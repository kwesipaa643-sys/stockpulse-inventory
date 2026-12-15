-- Row Level Security

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

alter table public.profiles     enable row level security;
alter table public.categories   enable row level security;
alter table public.products     enable row level security;
alter table public.stock_ledger enable row level security;

-- profiles: everyone signed in can read names; only admins change roles
create policy "profiles readable"      on public.profiles for select to authenticated using (true);
create policy "profiles admin update"  on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- categories
create policy "categories readable"    on public.categories for select to authenticated using (true);
create policy "categories admin write" on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- products
create policy "products readable"      on public.products for select to authenticated using (true);
create policy "products admin insert"  on public.products for insert to authenticated with check (public.is_admin());
create policy "products admin update"  on public.products for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
-- no delete policy: products are archived (is_active = false), never deleted

-- stock_ledger: read only for clients. Inserts happen inside the RPC.
create policy "ledger readable" on public.stock_ledger for select to authenticated using (true);

revoke all on public.stock_ledger from anon, authenticated;
grant select on public.stock_ledger to authenticated;
revoke delete on public.products from anon, authenticated;
