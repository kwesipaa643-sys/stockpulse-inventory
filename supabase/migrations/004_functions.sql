-- RPC functions + realtime

-- Atomically record a movement -----------------------------------------
-- IN / OUT : p_quantity is a positive number
-- ADJUSTMENT: p_quantity is a signed, non-zero delta and p_note is required
create or replace function public.record_stock_movement(
  p_product_id uuid,
  p_type       text,
  p_quantity   integer,
  p_note       text default null
)
returns public.stock_ledger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user    uuid := auth.uid();
  v_product public.products%rowtype;
  v_delta   integer;
  v_balance integer;
  v_row     public.stock_ledger;
begin
  if v_user is null then
    raise exception 'You must be signed in.' using errcode = '28000';
  end if;

  if p_type not in ('IN', 'OUT', 'ADJUSTMENT') then
    raise exception 'Unknown movement type: %', p_type;
  end if;

  if p_quantity is null or p_quantity = 0 then
    raise exception 'Quantity must not be zero.';
  end if;

  if p_type in ('IN', 'OUT') and p_quantity < 0 then
    raise exception 'Quantity must be positive for % movements.', p_type;
  end if;

  if p_type = 'ADJUSTMENT' and length(trim(coalesce(p_note, ''))) = 0 then
    raise exception 'A reason is required for adjustments.';
  end if;

  select * into v_product from public.products where id = p_product_id for update;
  if not found then
    raise exception 'Product not found.';
  end if;
  if not v_product.is_active then
    raise exception 'Product "%" is archived.', v_product.name;
  end if;

  v_delta := case p_type when 'OUT' then -p_quantity else p_quantity end;
  v_balance := v_product.current_quantity + v_delta;

  if v_balance < 0 then
    raise exception 'Not enough stock: % in stock, % requested.',
      v_product.current_quantity, abs(v_delta);
  end if;

  insert into public.stock_ledger (product_id, movement_type, quantity_change, balance_after, note, created_by)
  values (p_product_id, p_type, v_delta, v_balance, nullif(trim(p_note), ''), v_user)
  returning * into v_row;

  perform set_config('stockpulse.rpc', 'on', true);
  update public.products set current_quantity = v_balance where id = p_product_id;
  perform set_config('stockpulse.rpc', 'off', true);

  return v_row;
end;
$$;

revoke all on function public.record_stock_movement(uuid, text, integer, text) from public, anon;
grant execute on function public.record_stock_movement(uuid, text, integer, text) to authenticated;

-- Products at or below their reorder level -------------------------------
create or replace function public.get_low_stock_products()
returns setof public.products
language sql
stable
as $$
  select * from public.products
  where is_active and current_quantity <= reorder_level
  order by current_quantity asc, name asc;
$$;

-- Dashboard numbers --------------------------------------------------------
create or replace function public.get_dashboard_summary()
returns json
language sql
stable
as $$
  select json_build_object(
    'total_products',   (select count(*) from public.products where is_active),
    'total_units',      (select coalesce(sum(current_quantity), 0) from public.products where is_active),
    'low_stock_count',  (select count(*) from public.products
                          where is_active and current_quantity > 0 and current_quantity <= reorder_level),
    'out_of_stock',     (select count(*) from public.products where is_active and current_quantity = 0),
    'movements_today',  (select count(*) from public.stock_ledger where created_at >= date_trunc('day', now()))
  );
$$;

grant execute on function public.get_low_stock_products() to authenticated;
grant execute on function public.get_dashboard_summary() to authenticated;

-- Realtime ------------------------------------------------------------------
alter publication supabase_realtime add table public.products;
alter publication supabase_realtime add table public.stock_ledger;
