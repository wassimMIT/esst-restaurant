-- ESST Restaurant — least-privilege API grants
-- Apply after 001_initial_schema.sql and 002_menu_storage.sql.
-- RLS policies and SQL grants are both required: policies do not remove table privileges.

revoke all privileges on table
  public.profiles,
  public.menu_categories,
  public.menu_items,
  public.orders,
  public.order_items
from anon, authenticated;

-- Public visitors may read only the menu tables (RLS still filters active rows).
grant select on table public.menu_categories, public.menu_items to anon, authenticated;

-- Signed-in users may read their own profile/orders; RLS scopes the rows.
grant select on table public.profiles, public.orders, public.order_items to authenticated;

-- Menu writes are granted to authenticated users at SQL level, but RLS restricts
-- every insert/update/delete to accounts whose database profile role is admin.
grant insert, update, delete on table public.menu_categories, public.menu_items to authenticated;

-- Order updates remain admin-only through the orders_admin_update RLS policy.
-- Order creation is only through place_order(), which recalculates server-side prices.
grant update on table public.orders to authenticated;

-- Trigger functions are not RPC endpoints. Revoke direct invocation.
revoke all privileges on function public.handle_new_user() from public, anon, authenticated;

-- Explicitly limit privileged helper/order RPC functions to signed-in users.
revoke all privileges on function public.is_admin() from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;

revoke all privileges on function public.place_order(jsonb, text) from public, anon, authenticated;
grant execute on function public.place_order(jsonb, text) to authenticated;
