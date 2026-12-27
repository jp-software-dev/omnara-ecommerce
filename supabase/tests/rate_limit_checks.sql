-- Comprueba el límite de peticiones. Siempre se revierte; falla con "FAIL:".
begin;

do $$
declare
  v_items jsonb;
  v_user uuid;
  v_order jsonb;
  i integer;
begin
  select jsonb_build_array(jsonb_build_object('variant_id', pv.id, 'quantity', 1)) into v_items
    from public.product_variants pv join public.products p on p.id = pv.product_id
   where pv.stock_quantity > 10 and p.status = 'active' limit 1;
  select id into v_user from public.profiles where role = 'customer' limit 1;
  update public.app_settings set demo_payments_enabled = true where id = 1;

  v_order := public.server_place_demo_order('prueba-sql', v_user, v_items, 'MXN', 'limite@example.com', '', null);
  if (select user_id from public.orders where id = (v_order->>'order_id')::uuid) is distinct from v_user then
    raise exception 'FAIL: the order was not assigned to the buyer';
  end if;

  for i in 1..30 loop
    perform public.server_create_checkout_quote('prueba-sql', v_items, 'MXN', '');
  end loop;
  begin
    perform public.server_create_checkout_quote('prueba-sql', v_items, 'MXN', '');
    raise exception 'FAIL: the quote limit did not apply';
  exception when others then
    if sqlerrm <> 'Too many requests' then raise; end if;
  end;
  -- otro visitante no queda afectado
  perform public.server_create_checkout_quote('otro-visitante', v_items, 'MXN', '');

  if has_function_privilege('anon', 'public.server_place_demo_order(text,uuid,jsonb,text,text,text,jsonb)', 'execute')
     or has_function_privilege('authenticated', 'public.server_create_checkout_quote(text,jsonb,text,text)', 'execute') then
    raise exception 'FAIL: users can call the server functions';
  end if;
end $$;

rollback;

-- El navegador no puede saltarse el límite llamando a las funciones originales.
do $$
begin
  if has_function_privilege('anon', 'public.place_demo_order(jsonb,text,text,text,jsonb)', 'execute')
     or has_function_privilege('authenticated', 'public.place_demo_order(jsonb,text,text,text,jsonb)', 'execute')
     or has_function_privilege('anon', 'public.create_checkout_quote(jsonb,text,text)', 'execute')
     or has_function_privilege('authenticated', 'public.create_checkout_quote(jsonb,text,text)', 'execute') then
    raise exception 'FAIL: the browser can still call the checkout functions directly';
  end if;
end $$;
