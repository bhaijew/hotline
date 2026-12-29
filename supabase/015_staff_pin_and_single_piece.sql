-- ============================================================================
-- Pizza POS Suite — Migration 015:
-- 1. Staff Login PIN (employees.pin + login_pos_by_pin RPC)
-- 2. Editable Total Bill support in place_pos_order (p_custom_total)
-- ============================================================================

-- 1. Add PIN column to employees for per-staff POS login
alter table public.employees
  add column if not exists pin text not null default '';

-- 2. PIN login RPC: supports Owner Shop PIN OR any active Employee's PIN
create or replace function public.login_pos_by_pin(p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_clean text := trim(coalesce(p_pin, ''));
  v_shop  record;
  v_emp   record;
begin
  if length(v_clean) < 4 then
    return null;
  end if;

  -- Check Owner / Shop PIN first
  select *
    into v_shop
    from public.shops
   where pos_pin = v_clean
   order by updated_at desc
   limit 1;

  if v_shop is not null then
    return jsonb_build_object(
      'is_owner', true,
      'staff_id', null,
      'staff_name', 'Owner',
      'staff_role', 'Owner',
      'shop_pin', v_shop.pos_pin,
      'shop', row_to_json(v_shop)::jsonb
    );
  end if;

  -- Check active Staff / Employee PIN
  select e.id, e.name, e.role, e.shop_id, s.pos_pin as shop_pin
    into v_emp
    from public.employees e
    join public.shops s on s.id = e.shop_id
   where e.is_active = true
     and length(trim(e.pin)) >= 4
     and trim(e.pin) = v_clean
   order by e.created_at asc
   limit 1;

  if v_emp is not null then
    select * into v_shop from public.shops where id = v_emp.shop_id limit 1;
    return jsonb_build_object(
      'is_owner', false,
      'staff_id', v_emp.id,
      'staff_name', v_emp.name,
      'staff_role', v_emp.role,
      'shop_pin', v_emp.shop_pin,
      'shop', row_to_json(v_shop)::jsonb
    );
  end if;

  return null;
end;
$$;

grant execute on function public.login_pos_by_pin(text) to anon, authenticated;

-- 3. Update place_pos_order to accept optional p_custom_total (editable bill in POS)
create or replace function public.place_pos_order(
  p_shop_id uuid,
  p_pin text,
  p_order_type text,
  p_payment_method text,
  p_discount numeric,
  p_delivery_fee numeric,
  p_customer_name text,
  p_customer_phone text,
  p_delivery_address text,
  p_table_number text,
  p_notes text,
  p_items jsonb,
  p_custom_total numeric default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop record;
  v_order record;
  v_subtotal numeric(10,2) := 0;
  v_total_cost numeric(10,2) := 0;
  v_disc numeric(10,2) := greatest(0, coalesce(p_discount, 0));
  v_deliv numeric(10,2) := greatest(0, coalesce(p_delivery_fee, 0));
  v_deliv_applied numeric(10,2) := 0;
  v_taxable numeric(10,2) := 0;
  v_tax numeric(10,2) := 0;
  v_total numeric(10,2) := 0;
  v_item jsonb;
  v_prod record;
  v_qty integer;
  v_vname text;
  v_note text;
  v_uprice numeric(10,2);
  v_ucost numeric(10,2);
  v_vobj jsonb;
  v_items_json jsonb;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Cart is empty';
  end if;

  if p_order_type not in ('dine_in', 'takeaway', 'delivery') then
    raise exception 'Invalid order type';
  end if;

  if p_payment_method not in ('cash', 'card', 'online') then
    raise exception 'Invalid payment method';
  end if;

  select id, pos_pin, tax_percent
    into v_shop
    from public.shops
   where id = p_shop_id
   limit 1;

  if v_shop is null or length(coalesce(trim(p_pin), '')) < 4 or v_shop.pos_pin <> trim(p_pin) then
    raise exception 'Unauthorized POS PIN';
  end if;

  -- First pass: compute trusted subtotal & cost directly from DB products
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, least(200, coalesce((v_item->>'qty')::integer, 1)));
    v_vname := coalesce(trim(v_item->>'variant_name'), '');

    select id, name, price, cost_price, variants
      into v_prod
      from public.products
     where id = (v_item->>'product_id')::uuid
       and shop_id = p_shop_id
       and is_active = true
     limit 1;

    if v_prod is null then
      raise exception 'One of the selected items is inactive or unavailable';
    end if;

    v_uprice := v_prod.price;
    v_ucost := v_prod.cost_price;

    if v_vname <> '' and jsonb_array_length(coalesce(v_prod.variants, '[]'::jsonb)) > 0 then
      select elem into v_vobj
        from jsonb_array_elements(v_prod.variants) elem
       where elem->>'name' = v_vname
       limit 1;
      if v_vobj is not null then
        v_uprice := coalesce((v_vobj->>'price')::numeric, v_prod.price);
        v_ucost := coalesce((v_vobj->>'cost_price')::numeric, v_prod.cost_price);
      end if;
    end if;

    v_subtotal := v_subtotal + (v_uprice * v_qty);
    v_total_cost := v_total_cost + (v_ucost * v_qty);
  end loop;

  v_deliv_applied := case when p_order_type = 'delivery' then v_deliv else 0 end;
  v_taxable := greatest(0, v_subtotal - v_disc);
  v_tax := round(v_taxable * (coalesce(v_shop.tax_percent, 0) / 100.0), 2);
  v_total := greatest(0, v_taxable + v_tax + v_deliv_applied);

  -- Allow cashier to override/edit the final total bill in POS
  if p_custom_total is not null and p_custom_total >= 0 then
    v_total := round(p_custom_total, 2);
    if v_disc = 0 and v_total < (v_subtotal + v_tax + v_deliv_applied) then
      v_disc := round((v_subtotal + v_tax + v_deliv_applied) - v_total, 2);
    end if;
  end if;

  insert into public.orders (
    shop_id, order_type, payment_method, status,
    customer_name, customer_phone, delivery_address, table_number, notes,
    subtotal, discount, delivery_fee, tax_amount, total, total_cost, net_profit
  )
  values (
    p_shop_id, p_order_type, p_payment_method, 'preparing',
    left(coalesce(trim(p_customer_name), ''), 120),
    left(coalesce(trim(p_customer_phone), ''), 40),
    left(coalesce(trim(p_delivery_address), ''), 250),
    left(coalesce(trim(p_table_number), ''), 20),
    left(coalesce(trim(p_notes), ''), 250),
    v_subtotal, v_disc, v_deliv_applied,
    v_tax, v_total, v_total_cost, greatest(0, v_total - v_total_cost)
  )
  returning * into v_order;

  -- Second pass: insert order_items with DB-verified unit prices
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, least(200, coalesce((v_item->>'qty')::integer, 1)));
    v_vname := coalesce(trim(v_item->>'variant_name'), '');
    v_note := left(coalesce(trim(v_item->>'item_note'), ''), 160);

    select id, name, price, cost_price, variants
      into v_prod
      from public.products
     where id = (v_item->>'product_id')::uuid
       and shop_id = p_shop_id
       and is_active = true
     limit 1;

    v_uprice := v_prod.price;
    v_ucost := v_prod.cost_price;

    if v_vname <> '' and jsonb_array_length(coalesce(v_prod.variants, '[]'::jsonb)) > 0 then
      select elem into v_vobj
        from jsonb_array_elements(v_prod.variants) elem
       where elem->>'name' = v_vname
       limit 1;
      if v_vobj is not null then
        v_uprice := coalesce((v_vobj->>'price')::numeric, v_prod.price);
        v_ucost := coalesce((v_vobj->>'cost_price')::numeric, v_prod.cost_price);
      end if;
    end if;

    insert into public.order_items (
      order_id, product_id, product_name, variant_name,
      unit_price, unit_cost, qty, line_total, item_note
    )
    values (
      v_order.id, v_prod.id, v_prod.name, v_vname,
      v_uprice, v_ucost, v_qty, (v_uprice * v_qty), v_note
    );
  end loop;

  select coalesce(jsonb_agg(row_to_json(oi)::jsonb order by oi.created_at), '[]'::jsonb)
    into v_items_json
    from public.order_items oi
   where oi.order_id = v_order.id;

  return row_to_json(v_order)::jsonb || jsonb_build_object('order_items', v_items_json);
end;
$$;

grant execute on function public.place_pos_order(
  uuid, text, text, text, numeric, numeric, text, text, text, text, text, jsonb, numeric
) to anon, authenticated;
