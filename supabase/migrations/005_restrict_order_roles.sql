-- Allow orders at any time and assign the next upcoming 11:30 AM pickup in Algiers.
create or replace function public.place_order(p_items jsonb, p_note text default '')
returns table(order_id uuid, total_da integer, pickup_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_order_id uuid;
  v_role text;
  v_total integer;
  v_pickup timestamptz;
  v_pickup_local timestamp;
  v_item jsonb;
  v_item_id uuid;
  v_qty integer;
  v_name text;
  v_price integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select p.role into v_role from public.profiles p where p.id = v_user_id;
  if v_role is null or v_role not in ('student', 'admin') then
    raise exception 'Only student and administrator accounts can place orders' using errcode = '42501';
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

  -- Choose today's 11:30 AM if it is still upcoming; otherwise choose tomorrow.
  v_pickup_local := (now() at time zone 'Africa/Algiers')::date + time '11:30';
  if v_pickup_local <= (now() at time zone 'Africa/Algiers') then
    v_pickup_local := v_pickup_local + interval '1 day';
  end if;
  v_pickup := v_pickup_local at time zone 'Africa/Algiers';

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
