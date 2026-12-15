-- Optional sample data. Run AFTER you have signed up at least one user
-- (opening stock is recorded as ledger rows owned by the first admin).

insert into public.categories (name) values
  ('Beverages'), ('Snacks'), ('Stationery'), ('Cleaning')
on conflict (name) do nothing;

insert into public.products (sku, name, category_id, unit, reorder_level)
select v.sku, v.name, c.id, v.unit, v.reorder
from (values
  ('BEV-001', 'Bottled water 500ml', 'Beverages', 'pcs', 24),
  ('BEV-002', 'Orange juice 1L',     'Beverages', 'pcs', 12),
  ('SNK-001', 'Salted peanuts',      'Snacks',    'pcs', 20),
  ('SNK-002', 'Biscuits pack',       'Snacks',    'pcs', 15),
  ('STA-001', 'A4 paper ream',       'Stationery','ream', 10),
  ('STA-002', 'Ballpoint pens (box)','Stationery','box', 5),
  ('CLN-001', 'Hand soap 500ml',     'Cleaning',  'pcs', 8)
) as v(sku, name, cat, unit, reorder)
join public.categories c on c.name = v.cat
on conflict (sku) do nothing;

-- Opening stock through the ledger, attributed to the first admin.
do $$
declare
  v_admin uuid := (select id from public.profiles where role = 'admin' order by created_at limit 1);
  r record;
begin
  if v_admin is null then
    raise notice 'No admin profile yet - sign up first, then re-run the opening-stock block.';
    return;
  end if;

  for r in
    select p.id, v.qty
    from public.products p
    join (values ('BEV-001', 60), ('BEV-002', 10), ('SNK-001', 35),
                 ('SNK-002', 14), ('STA-001', 25), ('STA-002', 0), ('CLN-001', 6)) as v(sku, qty)
      on v.sku = p.sku
    where v.qty > 0 and p.current_quantity = 0
  loop
    insert into public.stock_ledger (product_id, movement_type, quantity_change, balance_after, note, created_by)
    values (r.id, 'IN', r.qty, r.qty, 'Opening stock', v_admin);

    perform set_config('stockpulse.rpc', 'on', true);
    update public.products set current_quantity = r.qty where id = r.id;
    perform set_config('stockpulse.rpc', 'off', true);
  end loop;
end $$;
