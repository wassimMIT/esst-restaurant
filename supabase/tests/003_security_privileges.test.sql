-- pgTAP checks for the ESST Restaurant least-privilege grants.
begin;
select plan(19);

select ok(not has_table_privilege('anon', 'public.profiles', 'SELECT'),
  'anonymous visitors cannot read profiles');
select ok(not has_table_privilege('anon', 'public.orders', 'SELECT'),
  'anonymous visitors cannot read orders');
select ok(not has_table_privilege('anon', 'public.order_items', 'SELECT'),
  'anonymous visitors cannot read order items');
select ok(has_table_privilege('anon', 'public.menu_categories', 'SELECT'),
  'anonymous visitors can read menu categories');
select ok(has_table_privilege('anon', 'public.menu_items', 'SELECT'),
  'anonymous visitors can read menu items');

select ok(has_table_privilege('authenticated', 'public.profiles', 'SELECT'),
  'signed-in users can read profiles subject to RLS');
select ok(has_table_privilege('authenticated', 'public.orders', 'SELECT'),
  'signed-in users can read orders subject to RLS');
select ok(has_table_privilege('authenticated', 'public.order_items', 'SELECT'),
  'signed-in users can read order items subject to RLS');
select ok(not has_table_privilege('anon', 'public.menu_items', 'INSERT'),
  'anonymous visitors cannot create menu items');
select ok(not has_table_privilege('anon', 'public.menu_categories', 'DELETE'),
  'anonymous visitors cannot delete categories');
select ok(not has_function_privilege('anon', 'public.place_order(jsonb,text)', 'EXECUTE'),
  'anonymous visitors cannot call the order RPC');
select ok(not has_function_privilege('anon', 'public.handle_new_user()', 'EXECUTE'),
  'anonymous visitors cannot invoke the auth trigger function');


select ok((select relrowsecurity from pg_class where oid = 'public.profiles'::regclass),
  'RLS is enabled on profiles');
select ok((select relrowsecurity from pg_class where oid = 'public.menu_categories'::regclass),
  'RLS is enabled on menu categories');
select ok((select relrowsecurity from pg_class where oid = 'public.menu_items'::regclass),
  'RLS is enabled on menu items');
select ok((select relrowsecurity from pg_class where oid = 'public.orders'::regclass),
  'RLS is enabled on orders');
select ok((select relrowsecurity from pg_class where oid = 'public.order_items'::regclass),
  'RLS is enabled on order items');
select ok(not has_function_privilege('anon', 'public.is_admin()', 'EXECUTE'),
  'anonymous visitors cannot call the admin helper');
select ok(has_function_privilege('authenticated', 'public.place_order(jsonb,text)', 'EXECUTE'),
  'signed-in users can call the protected order RPC');

select * from finish();
rollback;
