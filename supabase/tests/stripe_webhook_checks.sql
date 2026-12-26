-- Comprueba el alta de pedidos de Stripe. Siempre se revierte; falla con "FAIL:".
begin;

do $$
declare
  v_variant uuid;
  v_stock integer;
  v_first uuid;
  v_again uuid;
  v_order jsonb := jsonb_build_object(
    'order_number', 'ORD-PRUEBA01', 'currency', 'MXN', 'subtotal_cents', 100, 'shipping_cents', 0,
    'discount_cents', 0, 'total_cents', 100, 'stripe_payment_intent_id', 'pi_prueba_sql',
    'customer_email', 'prueba@example.com',
    'shipping_address_snapshot', jsonb_build_object('name', 'Prueba', 'address',
      jsonb_build_object('line1', 'Calle 1', 'city', 'Puebla', 'state', 'PUE', 'postal_code', '72000', 'country', 'MX')));
  v_items jsonb;
begin
  select id, stock_quantity into v_variant, v_stock from public.product_variants where stock_quantity > 0 limit 1;
  v_items := jsonb_build_array(jsonb_build_object('v', v_variant, 'q', 1, 'p', 100));

  v_first := public.place_stripe_order('evt_prueba_1', v_order, v_items);
  v_again := public.place_stripe_order('evt_prueba_1', v_order, v_items);
  if v_first <> v_again then raise exception 'FAIL: a repeated event created another order'; end if;
  if (select stock_quantity from public.product_variants where id = v_variant) <> v_stock - 1 then
    raise exception 'FAIL: stock was not decremented exactly once';
  end if;

  begin
    perform public.place_stripe_order('evt_prueba_2',
      v_order || '{"stripe_payment_intent_id":"pi_prueba_mal","order_number":"ORD-PRUEBA02"}'::jsonb,
      v_items || '[{"v":"00000000-0000-0000-0000-000000000000","q":1,"p":1}]'::jsonb);
    raise exception 'FAIL: an order with an unknown variant was accepted';
  exception when others then
    if sqlerrm like 'FAIL:%' then raise; end if;
  end;
  if exists (select 1 from public.orders where stripe_payment_intent_id = 'pi_prueba_mal') then
    raise exception 'FAIL: a partial order was left behind';
  end if;

  if has_function_privilege('authenticated', 'public.place_stripe_order(text,jsonb,jsonb)', 'execute') then
    raise exception 'FAIL: users can create paid orders';
  end if;
end $$;

rollback;
