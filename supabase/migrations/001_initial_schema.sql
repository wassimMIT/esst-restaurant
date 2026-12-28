-- ESST Restaurant — initial secure PostgreSQL schema
-- Run in Supabase SQL Editor as the project owner. Review before production.

create extension if not exists pgcrypto;

create type public.app_role as enum ('student', 'admin');
create type public.order_status as enum ('placed', 'preparing', 'ready', 'collected', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role public.app_role not null default 'student',
  created_at timestamptz not null default now(),
  constraint profiles_name_length check (full_name is null or char_length(full_name) <= 120)
);

create table public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.menu_categories(id) on delete restrict,
  slug text not null unique,
  name text not null,
  description text not null default '',
  price_da integer not null check (price_da between 1 and 1000000),
  image_url text,
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint menu_name_length check (char_length(name) between 1 and 120),
  constraint menu_description_length check (char_length(description) <= 1000)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  status public.order_status not null default 'placed',
  note text not null default '',
  total_da integer not null check (total_da > 0),
  pickup_at timestamptz not null,
  created_at timestamptz not null default now(),
  constraint order_note_length check (char_length(note) <= 200)
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid not null references public.menu_items(id) on delete restrict,
  item_name text not null,
  unit_price_da integer not null check (unit_price_da > 0),
  quantity integer not null check (quantity between 1 and 20),
  line_total_da integer generated always as (unit_price_da * quantity) stored
);

create index orders_user_created_idx on public.orders(user_id, created_at desc);
create index order_items_order_idx on public.order_items(order_id);
create index menu_items_category_available_idx on public.menu_items(category_id, is_available);

-- This helper avoids recursive profile RLS checks when policies need the admin role.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'::public.app_role
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- Create a student profile automatically. Role is never taken from user-supplied metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120), ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Profiles: users can read their own profile; admins can read all.
create policy "profiles_select_self_or_admin" on public.profiles
for select to authenticated
using (id = (select auth.uid()) or (select public.is_admin()));

-- Public menu reads expose active categories and available items only.
create policy "categories_read_active" on public.menu_categories
for select to anon, authenticated
using (is_active or (select public.is_admin()));

create policy "menu_read_available" on public.menu_items
for select to anon, authenticated
using (
  (is_available and exists (
    select 1 from public.menu_categories c
    where c.id = category_id and c.is_active
  ))
  or (select public.is_admin())
);

-- Only admins can mutate menu data.
create policy "categories_admin_insert" on public.menu_categories
for insert to authenticated with check ((select public.is_admin()));
create policy "categories_admin_update" on public.menu_categories
for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "categories_admin_delete" on public.menu_categories
for delete to authenticated using ((select public.is_admin()));

create policy "menu_admin_insert" on public.menu_items
for insert to authenticated with check ((select public.is_admin()));
create policy "menu_admin_update" on public.menu_items
for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "menu_admin_delete" on public.menu_items
for delete to authenticated using ((select public.is_admin()));

-- Orders: students see only their own; admins can see and update all.
create policy "orders_read_own_or_admin" on public.orders
for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "orders_admin_update" on public.orders
for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "order_items_read_own_or_admin" on public.order_items
for select to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_id
      and (o.user_id = (select auth.uid()) or (select public.is_admin()))
  )
);

-- No direct client INSERT/UPDATE/DELETE policies for orders or order_items.
-- Orders must be created through this database function, which recalculates prices.
create or replace function public.place_order(p_items jsonb, p_note text default '')
returns table(order_id uuid, total_da integer, pickup_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_order_id uuid;
  v_total integer;
  v_pickup timestamptz;
  v_item jsonb;
  v_item_id uuid;
  v_qty integer;
  v_name text;
  v_price integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 20 then
    raise exception 'Invalid order items' using errcode = '22023';
  end if;

  if char_length(coalesce(p_note, '')) > 200 then
    raise exception 'Note is too long' using errcode = '22023';
  end if;

  v_total := 0;
  for v_item in select value from jsonb_array_elements(p_items)
  loop
    if jsonb_typeof(v_item) <> 'object'
       or not (v_item ? 'id') or not (v_item ? 'qty') then
      raise exception 'Invalid item format' using errcode = '22023';
    end if;

    begin
      v_item_id := (v_item ->> 'id')::uuid;
      v_qty := (v_item ->> 'qty')::integer;
    exception when others then
      raise exception 'Invalid item values' using errcode = '22023';
    end;

    if v_qty < 1 or v_qty > 20 then
      raise exception 'Quantity must be between 1 and 20' using errcode = '22023';
    end if;

    select mi.name, mi.price_da into v_name, v_price
    from public.menu_items mi
    join public.menu_categories mc on mc.id = mi.category_id
    where mi.id = v_item_id and mi.is_available and mc.is_active;

    if not found then
      raise exception 'A menu item is unavailable' using errcode = '22023';
    end if;

    v_total := v_total + (v_price * v_qty);
  end loop;

  if v_total <= 0 or v_total > 20000000 then
    raise exception 'Invalid order total' using errcode = '22023';
  end if;

  -- ESST pickup is currently configured as 11:30 local Africa/Algiers.
  v_pickup := (
    (now() at time zone 'Africa/Algiers')::date + time '11:30'
  ) at time zone 'Africa/Algiers';

  insert into public.orders(user_id, note, total_da, pickup_at)
  values (v_user_id, coalesce(p_note, ''), v_total, v_pickup)
  returning id into v_order_id;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_item_id := (v_item ->> 'id')::uuid;
    v_qty := (v_item ->> 'qty')::integer;

    select mi.name, mi.price_da into v_name, v_price
    from public.menu_items mi
    join public.menu_categories mc on mc.id = mi.category_id
    where mi.id = v_item_id and mi.is_available and mc.is_active;

    insert into public.order_items(order_id, menu_item_id, item_name, unit_price_da, quantity)
    values (v_order_id, v_item_id, v_name, v_price, v_qty);
  end loop;

  return query select v_order_id, v_total, v_pickup;
end;
$$;

revoke all on function public.place_order(jsonb, text) from public;
grant execute on function public.place_order(jsonb, text) to authenticated;

-- Grant only the table operations needed by the browser client.
grant select on public.menu_categories, public.menu_items to anon, authenticated;
grant select on public.profiles, public.orders, public.order_items to authenticated;
grant insert, update, delete on public.menu_categories, public.menu_items to authenticated;
grant update on public.orders to authenticated;

-- IMPORTANT: promote the first trusted administrator manually from the SQL Editor:
-- update public.profiles set role = 'admin' where id = '<AUTH_USER_UUID>';
-- Never expose a client-side role editor or accept role from signup metadata.
