-- Datos mínimos para las pruebas SQL en la base desechable de la CI. Nunca en el proyecto real.
do $$
declare
  v_users text[] := array['admin','vendedor1','vendedor2','cliente1','cliente2'];
  v_name text;
  v_id uuid;
  v_vendor uuid;
  v_product uuid;
  i integer := 0;
  n integer;
begin
  foreach v_name in array v_users loop
    i := i + 1;
    v_id := ('00000000-0000-0000-0000-00000000000' || i)::uuid;
    insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at, updated_at)
    values (v_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
            v_name || '@example.com', json_build_object('full_name', v_name), now(), now());
  end loop;

  update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-000000000001';
  update public.profiles set role = 'vendor'
   where id in ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003');

  for i in 2..3 loop
    v_vendor := ('00000000-0000-0000-0000-00000000000' || i)::uuid;
    insert into public.businesses (owner_id, slug, name)
    values (v_vendor, 'tienda-' || i, 'Tienda ' || i)
    on conflict (owner_id) do nothing;
  end loop;

  -- dos productos de la plataforma y dos por tienda
  for n in 1..6 loop
    v_vendor := case when n <= 2 then null
                     when n <= 4 then '00000000-0000-0000-0000-000000000002'::uuid
                     else '00000000-0000-0000-0000-000000000003'::uuid end;
    insert into public.products (vendor_id, slug, name, base_price_mxn_cents, status)
    values (v_vendor, 'producto-' || n, json_build_object('es', 'Producto ' || n, 'en', 'Product ' || n), 25000 + n * 1000, 'active')
    returning id into v_product;
    insert into public.product_variants (product_id, sku, stock_quantity) values (v_product, 'SKU-' || n, 500);
  end loop;
end $$;

-- Las pruebas usan el pago simulado.
update public.app_settings set demo_payments_enabled = true where id = 1;
