-- ============================================================================
-- Pizzaa Hotline — Complete Real Menu Seed (Categories, Products, Variants & WebP Images)
-- Run in Supabase Dashboard -> SQL Editor -> New Query (after 000_all_in_one_setup.sql)
-- ============================================================================

do $$
declare
  v_shop_id uuid;
  v_owner_id uuid;
  c_deals uuid;
  c_family uuid;
  c_pizza uuid;
  c_burgers uuid;
  c_fries_pasta uuid;
  c_paratha uuid;
  c_wings uuid;
  c_shawarma uuid;
  c_blaster uuid;
  c_bbq uuid;
begin
  -- 1. Find existing shop or create one for the first auth user
  select id into v_shop_id from public.shops order by created_at asc limit 1;

  if v_shop_id is null then
    select id into v_owner_id from auth.users order by created_at asc limit 1;
    if v_owner_id is null then
      raise exception 'No user found in auth.users. Create an admin user in Authentication -> Users first.';
    end if;

    insert into public.shops (owner_id, name, phone, address, currency, footer_text, paper_width, pos_pin, pin_lock_enabled)
    values (
      v_owner_id,
      'Pizzaa Hotline',
      '0327-5757848',
      'Bhatti Mor, Dhoke Amb, Jhelum Chakwal Road',
      'Rs.',
      'Good Food .. Good Mood',
      58,
      '1234',
      true
    )
    returning id into v_shop_id;
  else
    update public.shops
       set name = 'Pizzaa Hotline',
           phone = '0327-5757848',
           address = 'Bhatti Mor, Dhoke Amb, Jhelum Chakwal Road',
           footer_text = 'Good Food .. Good Mood'
     where id = v_shop_id;
  end if;

  -- 2. Clear previous menu items for a clean import
  delete from public.products where shop_id = v_shop_id;
  delete from public.categories where shop_id = v_shop_id;

  -- 3. Insert Categories
  insert into public.categories (shop_id, name, color_hex, sort_order, is_active)
  values (v_shop_id, 'Deals', '#dc2626', 1, true) returning id into c_deals;

  insert into public.categories (shop_id, name, color_hex, sort_order, is_active)
  values (v_shop_id, 'Family Deals', '#b91c1c', 2, true) returning id into c_family;

  insert into public.categories (shop_id, name, color_hex, sort_order, is_active)
  values (v_shop_id, 'Pizza', '#ea580c', 3, true) returning id into c_pizza;

  insert into public.categories (shop_id, name, color_hex, sort_order, is_active)
  values (v_shop_id, 'Burgers', '#d97706', 4, true) returning id into c_burgers;

  insert into public.categories (shop_id, name, color_hex, sort_order, is_active)
  values (v_shop_id, 'Fries & Pasta', '#ca8a04', 5, true) returning id into c_fries_pasta;

  insert into public.categories (shop_id, name, color_hex, sort_order, is_active)
  values (v_shop_id, 'Paratha Roll', '#c2410c', 6, true) returning id into c_paratha;

  insert into public.categories (shop_id, name, color_hex, sort_order, is_active)
  values (v_shop_id, 'Wings & Nuggets', '#e11d48', 7, true) returning id into c_wings;

  insert into public.categories (shop_id, name, color_hex, sort_order, is_active)
  values (v_shop_id, 'Shawarma', '#059669', 8, true) returning id into c_shawarma;

  insert into public.categories (shop_id, name, color_hex, sort_order, is_active)
  values (v_shop_id, 'Hotline Blaster', '#7c3aed', 9, true) returning id into c_blaster;

  insert into public.categories (shop_id, name, color_hex, sort_order, is_active)
  values (v_shop_id, 'BBQ', '#991b1b', 10, true) returning id into c_bbq;

  -- 4. Insert Deals (1-14)
  insert into public.products (shop_id, category_id, name, description, price, variants, image_url, sort_order, is_active) values
    (v_shop_id, c_deals, 'Deal 1', 'Zinger Burger + 1 NR', 450, '[]'::jsonb, '/menu-presets/zinger-burger.webp', 1, true),
    (v_shop_id, c_deals, 'Deal 2', '1 Small Pizza + 1 NR', 590, '[]'::jsonb, '/menu-presets/tikka-pizza.webp', 2, true),
    (v_shop_id, c_deals, 'Deal 3', '2 Small Pizza + 500 ml Drink', 1050, '[]'::jsonb, '/menu-presets/family-deal.webp', 3, true),
    (v_shop_id, c_deals, 'Deal 4', '1 Large Pizza + 1.5 Ltr Drink', 1500, '[]'::jsonb, '/menu-presets/fajita-pizza.webp', 4, true),
    (v_shop_id, c_deals, 'Deal 5', '2 Large Pizza + 1.5 Ltr Drink', 2750, '[]'::jsonb, '/menu-presets/family-deal.webp', 5, true),
    (v_shop_id, c_deals, 'Deal 6', '5 Chicken Shawarma + 1.5 Ltr Drink', 1150, '[]'::jsonb, '/menu-presets/shawarma.webp', 6, true),
    (v_shop_id, c_deals, 'Deal 7', '1 Large Pizza + 4 Zinger Burger + 1.5 Ltr Drink', 2900, '[]'::jsonb, '/menu-presets/family-deal.webp', 7, true),
    (v_shop_id, c_deals, 'Deal 8', '1 Large Pizza + 2 Zinger Burgers + 1.5 Ltr Drink', 2150, '[]'::jsonb, '/menu-presets/family-deal.webp', 8, true),
    (v_shop_id, c_deals, 'Deal 9', 'Cheese Stick + 1 Kabab Bite + 6 Hot Wings + 6 Nuggets + 1 Ltr Drink', 2200, '[]'::jsonb, '/menu-presets/blaster-sides.webp', 9, true),
    (v_shop_id, c_deals, 'Deal 10', '1 Arabic Shawarma + 1 Arabic Roll + Regular Fries + 500 ml Drink', 1250, '[]'::jsonb, '/menu-presets/shawarma.webp', 10, true),
    (v_shop_id, c_deals, 'Deal 11', 'Hassan Mather Shawarma + Regular Fries + 1 NR', 750, '[]'::jsonb, '/menu-presets/shawarma.webp', 11, true),
    (v_shop_id, c_deals, 'Deal 12', 'Grilled Shawarma + 6 Hot Wings + 500 ml Drink', 1100, '[]'::jsonb, '/menu-presets/wings.webp', 12, true),
    (v_shop_id, c_deals, 'Deal 13', '1 Grill Burger + 6 Oven Baked Wings + Regular Fries', 1650, '[]'::jsonb, '/menu-presets/beef-burger.webp', 13, true),
    (v_shop_id, c_deals, 'Deal 14', '1 XL + 2 Zinger + Fries + 1.5 Ltr Drink', 3000, '[]'::jsonb, '/menu-presets/family-deal.webp', 14, true);

  -- 5. Insert Family Deals (1-3)
  insert into public.products (shop_id, category_id, name, description, price, variants, image_url, sort_order, is_active) values
    (v_shop_id, c_family, 'Family Deal 1', '2 Large Pizza + 3 Zinger + 1.5 Ltr Drink', 3800, '[]'::jsonb, '/menu-presets/family-deal.webp', 1, true),
    (v_shop_id, c_family, 'Family Deal 2', '1 XL Pizza + 2 Zinger Burger + Arabic Shawarma + 1.5 Ltr Drink + 12 Oven Baked Wings', 4200, '[]'::jsonb, '/menu-presets/family-deal.webp', 2, true),
    (v_shop_id, c_family, 'Family Deal 3', '1 Large Pizza + 1 Medium Pizza + 1 Cheese Stick + Large Fries + 1 Ltr Drink + 12 Hot Wings + 6 Nuggets', 4600, '[]'::jsonb, '/menu-presets/family-deal.webp', 3, true);

  -- 6. Insert Pizza (Regular Flavor & Pizza Hotline Special)
  insert into public.products (shop_id, category_id, name, description, price, variants, image_url, sort_order, is_active) values
    (v_shop_id, c_pizza, 'Tikka Pizza', 'Regular Flavor — Made Fresh Served Hot', 500, '[{"name":"Small (7 Inch)","price":500},{"name":"Medium (10 Inch)","price":1080},{"name":"Large (13 Inch)","price":1350},{"name":"XL (16 Inch)","price":2000}]'::jsonb, '/menu-presets/tikka-pizza.webp', 1, true),
    (v_shop_id, c_pizza, 'Fajita Pizza', 'Regular Flavor — Made Fresh Served Hot', 500, '[{"name":"Small (7 Inch)","price":500},{"name":"Medium (10 Inch)","price":1080},{"name":"Large (13 Inch)","price":1350},{"name":"XL (16 Inch)","price":2000}]'::jsonb, '/menu-presets/fajita-pizza.webp', 2, true),
    (v_shop_id, c_pizza, 'Mughlai Pizza', 'Regular Flavor — Made Fresh Served Hot', 500, '[{"name":"Small (7 Inch)","price":500},{"name":"Medium (10 Inch)","price":1080},{"name":"Large (13 Inch)","price":1350},{"name":"XL (16 Inch)","price":2000}]'::jsonb, '/menu-presets/malai-boti-pizza.webp', 3, true),
    (v_shop_id, c_pizza, 'BBQ Pizza', 'Regular Flavor — Made Fresh Served Hot', 500, '[{"name":"Small (7 Inch)","price":500},{"name":"Medium (10 Inch)","price":1080},{"name":"Large (13 Inch)","price":1350},{"name":"XL (16 Inch)","price":2000}]'::jsonb, '/menu-presets/pepperoni-pizza.webp', 4, true),
    (v_shop_id, c_pizza, 'Hot & Spicy Pizza', 'Regular Flavor — Made Fresh Served Hot', 500, '[{"name":"Small (7 Inch)","price":500},{"name":"Medium (10 Inch)","price":1080},{"name":"Large (13 Inch)","price":1350},{"name":"XL (16 Inch)","price":2000}]'::jsonb, '/menu-presets/tikka-pizza.webp', 5, true),
    (v_shop_id, c_pizza, 'Crown Crust Pizza', 'Pizza Hotline Special', 1250, '[{"name":"Medium","price":1250},{"name":"Large","price":1490},{"name":"XL","price":2500}]'::jsonb, '/menu-presets/crown-crust-pizza.webp', 6, true),
    (v_shop_id, c_pizza, 'Bihari Kabab Pizza', 'Pizza Hotline Special', 1250, '[{"name":"Medium","price":1250},{"name":"Large","price":1490},{"name":"XL","price":2500}]'::jsonb, '/menu-presets/malai-boti-pizza.webp', 7, true),
    (v_shop_id, c_pizza, 'Mountaineer Pizza', 'Pizza Hotline Special', 1250, '[{"name":"Medium","price":1250},{"name":"Large","price":1490},{"name":"XL","price":2500}]'::jsonb, '/menu-presets/crown-crust-pizza.webp', 8, true),
    (v_shop_id, c_pizza, 'Cheese Stuffed Crust Pizza', 'Pizza Hotline Special', 1250, '[{"name":"Medium","price":1250},{"name":"Large","price":1490},{"name":"XL","price":2500}]'::jsonb, '/menu-presets/cheese-pizza.webp', 9, true),
    (v_shop_id, c_pizza, 'Double Flavor Pizza', 'Pizza Hotline Special', 1250, '[{"name":"Medium","price":1250},{"name":"Large","price":1490},{"name":"XL","price":2500}]'::jsonb, '/menu-presets/fajita-pizza.webp', 10, true),
    (v_shop_id, c_pizza, 'Mushroom Pizza', 'Pizza Hotline Special', 1250, '[{"name":"Medium","price":1250},{"name":"Large","price":1490},{"name":"XL","price":2500}]'::jsonb, '/menu-presets/cheese-pizza.webp', 11, true);

  -- 7. Insert Burgers
  insert into public.products (shop_id, category_id, name, description, price, variants, image_url, sort_order, is_active) values
    (v_shop_id, c_burgers, 'Zinger Burger', 'Crispy golden chicken fillet burger', 350, '[]'::jsonb, '/menu-presets/zinger-burger.webp', 1, true),
    (v_shop_id, c_burgers, 'Chicken Patty Burger', 'Classic chicken patty burger', 280, '[]'::jsonb, '/menu-presets/zinger-burger.webp', 2, true),
    (v_shop_id, c_burgers, 'Supreme Burger', 'Double-loaded supreme chicken burger', 550, '[]'::jsonb, '/menu-presets/zinger-burger.webp', 3, true),
    (v_shop_id, c_burgers, 'Grilled Beef Burger', 'Chargrilled juicy beef burger', 750, '[]'::jsonb, '/menu-presets/beef-burger.webp', 4, true),
    (v_shop_id, c_burgers, 'Grilled Chicken Burger', 'Chargrilled tender chicken burger', 650, '[]'::jsonb, '/menu-presets/beef-burger.webp', 5, true);

  -- 8. Insert Fries & Pasta
  insert into public.products (shop_id, category_id, name, description, price, variants, image_url, sort_order, is_active) values
    (v_shop_id, c_fries_pasta, 'Fries', 'Crispy golden french fries', 200, '[{"name":"Regular","price":200},{"name":"Large","price":350}]'::jsonb, '/menu-presets/sides-garlic-fries.webp', 1, true),
    (v_shop_id, c_fries_pasta, 'Loaded Fries', 'Loaded cheese & sauce fries', 490, '[{"name":"Small","price":490},{"name":"Large","price":650}]'::jsonb, '/menu-presets/blaster-sides.webp', 2, true),
    (v_shop_id, c_fries_pasta, 'Crunchy Pasta', 'Baked crunchy cheese pasta', 550, '[{"name":"Regular","price":550},{"name":"Large","price":750}]'::jsonb, '/menu-presets/pasta.webp', 3, true),
    (v_shop_id, c_fries_pasta, 'Mushroom Alfredo Pasta', 'Creamy mushroom alfredo pasta', 750, '[{"name":"Regular","price":750},{"name":"Large","price":950}]'::jsonb, '/menu-presets/pasta.webp', 4, true),
    (v_shop_id, c_fries_pasta, 'Alfredo Pasta', 'Rich creamy alfredo pasta', 750, '[{"name":"Regular","price":750},{"name":"Large","price":950}]'::jsonb, '/menu-presets/pasta.webp', 5, true);

  -- 9. Insert Paratha Roll
  insert into public.products (shop_id, category_id, name, description, price, variants, image_url, sort_order, is_active) values
    (v_shop_id, c_paratha, 'Tandoori Paratha Roll', 'Smoky tandoori chicken paratha roll', 300, '[]'::jsonb, '/menu-presets/paratha-roll.webp', 1, true),
    (v_shop_id, c_paratha, 'Zinger Paratha Roll', 'Crispy zinger chicken paratha roll', 350, '[]'::jsonb, '/menu-presets/paratha-roll.webp', 2, true),
    (v_shop_id, c_paratha, 'Tikka Paratha Roll', 'Classic chicken tikka paratha roll', 300, '[]'::jsonb, '/menu-presets/paratha-roll.webp', 3, true),
    (v_shop_id, c_paratha, 'Chicken Cheese Paratha', 'Stuffed chicken & melted cheese paratha', 400, '[]'::jsonb, '/menu-presets/paratha-roll.webp', 4, true);

  -- 10. Insert Wings & Nuggets
  insert into public.products (shop_id, category_id, name, description, price, variants, image_url, sort_order, is_active) values
    (v_shop_id, c_wings, 'Hot Wings', 'Spicy crispy hot wings', 450, '[{"name":"6 Pcs","price":450},{"name":"12 Pcs","price":750}]'::jsonb, '/menu-presets/wings.webp', 1, true),
    (v_shop_id, c_wings, 'Oven Baked Wings', 'Tender oven baked wings', 550, '[{"name":"6 Pcs","price":550},{"name":"12 Pcs","price":850}]'::jsonb, '/menu-presets/wings.webp', 2, true),
    (v_shop_id, c_wings, 'Nuggets', 'Golden crispy chicken nuggets', 450, '[{"name":"6 Pcs","price":450},{"name":"12 Pcs","price":750}]'::jsonb, '/menu-presets/blaster-sides.webp', 3, true);

  -- 11. Insert Shawarma
  insert into public.products (shop_id, category_id, name, description, price, variants, image_url, sort_order, is_active) values
    (v_shop_id, c_shawarma, 'Hotline Arabic Shawarma', 'Signature Arabic style loaded shawarma', 650, '[]'::jsonb, '/menu-presets/shawarma.webp', 1, true),
    (v_shop_id, c_shawarma, 'Chicken Shawarma', 'Classic spiced chicken shawarma', 200, '[]'::jsonb, '/menu-presets/shawarma.webp', 2, true),
    (v_shop_id, c_shawarma, 'Zinger Shawarma', 'Crispy zinger chicken shawarma', 320, '[]'::jsonb, '/menu-presets/shawarma.webp', 3, true),
    (v_shop_id, c_shawarma, 'Mexican Shawarma', 'Zesty Mexican style shawarma', 450, '[]'::jsonb, '/menu-presets/shawarma.webp', 4, true);

  -- 12. Insert Hotline Blaster
  insert into public.products (shop_id, category_id, name, description, price, variants, image_url, sort_order, is_active) values
    (v_shop_id, c_blaster, 'Cheese Stick', 'Golden baked cheesy garlic sticks', 550, '[]'::jsonb, '/menu-presets/blaster-sides.webp', 1, true),
    (v_shop_id, c_blaster, 'Arabic Roll', 'Special Arabic chicken roll', 300, '[]'::jsonb, '/menu-presets/paratha-roll.webp', 2, true),
    (v_shop_id, c_blaster, 'Chicken Kabab Bites', 'Juicy chicken kabab bites', 600, '[]'::jsonb, '/menu-presets/blaster-sides.webp', 3, true),
    (v_shop_id, c_blaster, 'Calzone Chunks', 'Stuffed baked calzone chunks', 1050, '[]'::jsonb, '/menu-presets/blaster-sides.webp', 4, true);

  -- 13. Insert BBQ
  insert into public.products (shop_id, category_id, name, description, price, variants, image_url, sort_order, is_active) values
    (v_shop_id, c_bbq, 'Malai Boti', '1 Seekh — Creamy chargrilled malai boti', 200, '[]'::jsonb, '/menu-presets/bbq.webp', 1, true),
    (v_shop_id, c_bbq, 'Tikka Boti', '1 Seekh — Spicy chargrilled tikka boti', 180, '[]'::jsonb, '/menu-presets/bbq.webp', 2, true);
end
$$;
