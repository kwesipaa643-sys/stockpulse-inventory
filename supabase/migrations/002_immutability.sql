-- Ledger rows can never be changed or removed, by anyone.

create or replace function public.block_ledger_changes()
returns trigger
language plpgsql
as $$
begin
  raise exception 'stock_ledger is append-only: % is not allowed. Insert an ADJUSTMENT instead.', tg_op
    using errcode = 'P0001';
end;
$$;

create trigger stock_ledger_no_update_delete
  before update or delete on public.stock_ledger
  for each row execute function public.block_ledger_changes();

create trigger stock_ledger_no_truncate
  before truncate on public.stock_ledger
  for each statement execute function public.block_ledger_changes();

-- products.current_quantity may only be changed by record_stock_movement().
create or replace function public.guard_product_quantity()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    new.current_quantity := 0;               -- opening stock goes through the ledger
  elsif new.current_quantity is distinct from old.current_quantity
        and coalesce(current_setting('stockpulse.rpc', true), '') <> 'on' then
    raise exception 'current_quantity is derived from the ledger and cannot be edited directly.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger products_guard_quantity
  before insert or update on public.products
  for each row execute function public.guard_product_quantity();
