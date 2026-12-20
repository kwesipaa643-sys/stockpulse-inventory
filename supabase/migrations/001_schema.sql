-- StockPulse Inventory: schema
-- Run migrations 001 -> 004 in order in the Supabase SQL Editor.

create extension if not exists pgcrypto;

-- Profiles: one row per auth user ------------------------------------
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text not null default '',
  role       text not null default 'staff' check (role in ('admin', 'staff')),
  created_at timestamptz not null default now()
);

-- Categories ----------------------------------------------------------
create table public.categories (
  id   uuid primary key default gen_random_uuid(),
  name text not null unique check (length(trim(name)) > 0)
);

-- Products ------------------------------------------------------------
create table public.products (
  id               uuid primary key default gen_random_uuid(),
  sku              text not null unique check (length(trim(sku)) > 0),
  name             text not null check (length(trim(name)) > 0),
  category_id      uuid references public.categories (id) on delete set null,
  unit             text not null default 'pcs',
  reorder_level    integer not null default 0 check (reorder_level >= 0),
  current_quantity integer not null default 0 check (current_quantity >= 0),
  is_active        boolean not null default true,
  created_at       timestamptz not null default now()
);

create index products_category_idx on public.products (category_id);

-- Stock ledger (append-only) -----------------------------------------
create table public.stock_ledger (
  id              bigint generated always as identity primary key,
  product_id      uuid not null references public.products (id),
  movement_type   text not null check (movement_type in ('IN', 'OUT', 'ADJUSTMENT')),
  quantity_change integer not null check (quantity_change <> 0),
  balance_after   integer not null check (balance_after >= 0),
  note            text,
  created_by      uuid not null references public.profiles (id),
  created_at      timestamptz not null default now()
);

create index ledger_product_idx on public.stock_ledger (product_id, created_at desc);
create index ledger_created_idx on public.stock_ledger (created_at desc);

-- New auth user -> profile. The very first account becomes the admin. --
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtext('stockpulse_profiles_first_admin'));

  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), ''),
    case when exists (select 1 from public.profiles) then 'staff' else 'admin' end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
