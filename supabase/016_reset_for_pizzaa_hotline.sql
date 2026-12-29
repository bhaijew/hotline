-- ============================================================================
-- Pizzaa Hotline — Safe Reset for Products, Categories & Orders + Rename Shop
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

do $$
begin
  if to_regclass('public.order_items') is not null then
    execute 'delete from public.order_items';
  end if;

  if to_regclass('public.orders') is not null then
    execute 'delete from public.orders';
  end if;

  if to_regclass('public.products') is not null then
    execute 'delete from public.products';
  end if;

  if to_regclass('public.categories') is not null then
    execute 'delete from public.categories';
  end if;

  if to_regclass('public.shops') is not null then
    if exists (
      select 1 from information_schema.columns
       where table_schema = 'public' and table_name = 'shops' and column_name = 'name'
    ) then
      execute 'update public.shops set name = ''Pizzaa Hotline''';
    end if;

    if exists (
      select 1 from information_schema.columns
       where table_schema = 'public' and table_name = 'shops' and column_name = 'footer_text'
    ) then
      execute 'update public.shops set footer_text = ''Good Food .. Good Mood''';
    end if;
  end if;
end
$$;
