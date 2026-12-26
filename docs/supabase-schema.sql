-- HisabPro ERP — production backend design (NOT wired yet).
-- Next step after Hadi's verdict on modules/UI: create a dedicated Supabase
-- project, apply this schema, seed a demo tenant, and implement a Supabase
-- adapter behind the dataLayer interface in src/lib/data.js.
-- Money is integer taka everywhere. Due is derived, never stored.

create extension if not exists pgcrypto;

create table tenants (
  id uuid primary key default gen_random_uuid(),
  shop_name text not null,
  address text,
  phone text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table staff (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  auth_user_id uuid,                       -- Supabase Auth user; null for seeded demo staff
  name text not null,
  role text not null check (role in ('owner','manager','cashier')),
  phone text,
  active boolean not null default true
);

create table products (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  sku text not null,
  name text not null,
  name_bn text,
  category text not null,
  unit text not null default 'pcs',
  cost int not null check (cost >= 0),
  price int not null check (price >= 0),
  stock int not null default 0 check (stock >= 0),
  reorder_level int not null default 10,
  archived boolean not null default false,
  unique (tenant_id, sku)
);

create table customers (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  phone text,
  area text,
  opening_due int not null default 0
);

create table suppliers (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  phone text,
  area text,
  opening_due int not null default 0
);

create table sales (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  invoice_no text not null,
  customer_id uuid references customers(id),   -- null = walk-in (due must be 0)
  subtotal int not null,
  discount int not null default 0,
  total int not null,
  paid int not null,
  due int generated always as (total - paid) stored,
  payment_method text not null check (payment_method in ('Cash','bKash','Bank')),
  status text not null default 'completed' check (status in ('completed','returned')),
  cashier_id uuid references staff(id),
  created_at timestamptz not null default now(),
  check (customer_id is not null or paid >= total),
  unique (tenant_id, invoice_no)
);

create table sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references sales(id) on delete cascade,
  product_id uuid references products(id),
  name_snapshot text not null,
  category_snapshot text not null,
  qty int not null check (qty > 0),
  price int not null,
  cost int not null
);

create table purchases (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  supplier_id uuid not null references suppliers(id),
  product_id uuid not null references products(id),
  qty int not null check (qty > 0),
  cost int not null,
  total int generated always as (qty * cost) stored,
  paid int not null,
  status text not null default 'completed',
  created_at timestamptz not null default now()
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  party_type text not null check (party_type in ('customer','supplier')),
  party_id uuid not null,
  amount int not null check (amount > 0),
  method text not null check (method in ('Cash','bKash','Bank')),
  note text,
  created_at timestamptz not null default now()
);

create table expenses (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  category text not null,
  amount int not null check (amount > 0),
  note text,
  created_at timestamptz not null default now()
);

-- Row Level Security: every table is tenant-scoped.
-- Helper: tenant of the signed-in staff member.
create or replace function current_tenant_id() returns uuid
language sql stable security definer as $$
  select tenant_id from staff where auth_user_id = auth.uid() and active limit 1
$$;

create or replace function current_role() returns text
language sql stable security definer as $$
  select role from staff where auth_user_id = auth.uid() and active limit 1
$$;

alter table tenants   enable row level security;
alter table staff     enable row level security;
alter table products  enable row level security;
alter table customers enable row level security;
alter table suppliers enable row level security;
alter table sales     enable row level security;
alter table sale_items enable row level security;
alter table purchases enable row level security;
alter table payments  enable row level security;
alter table expenses  enable row level security;

-- Tenant members can read their tenant's rows (repeat per table in migration).
create policy tenant_read on products for select
  using (tenant_id = current_tenant_id());
-- Writes: owner/manager for catalogue & purchases; cashier limited to sales,
-- sale_items and customer payments. Deletes: owner only.
create policy catalogue_write on products for insert
  with check (tenant_id = current_tenant_id() and current_role() in ('owner','manager'));
create policy catalogue_update on products for update
  using (tenant_id = current_tenant_id() and current_role() in ('owner','manager'));
create policy owner_delete on products for delete
  using (tenant_id = current_tenant_id() and current_role() = 'owner');
-- (Same pattern applied to customers, suppliers, purchases, expenses,
--  payments, sales, sale_items, staff, tenants in the real migration.)

-- Demo tenant: seeded with is_demo = true, public read via a restricted
-- anon policy on demo rows only, writes go to a per-session copy, and a
-- scheduled job resets demo data nightly. No real client data ever enters
-- the demo tenant.
