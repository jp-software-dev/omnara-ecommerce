-- La cotización de Stripe debe dar lo mismo que el pago simulado. Siempre se revierte.
begin;

do $$
declare
  v_items jsonb;
  v_quote jsonb;
  v_demo jsonb;
  v_row record;
  v_code text;
begin
  select jsonb_agg(jsonb_build_object('variant_id', id, 'quantity', 1)) into v_items
    from (
      select distinct on (p.vendor_id) pv.id
        from public.product_variants pv join public.products p on p.id = pv.product_id
       where pv.stock_quantity > 1 and p.status = 'active'
       order by p.vendor_id
       limit 10
    ) s;
  update public.app_settings set demo_payments_enabled = true where id = 1;

  foreach v_code in array array['', (select code from public.business_coupons limit 1),
                                (select code from public.promo_codes where is_active limit 1)] loop
    v_quote := public.create_checkout_quote(v_items, 'MXN', coalesce(v_code, ''));
    v_demo := public.place_demo_order(v_items, 'MXN', 'cotizacion@example.com', coalesce(v_code, ''), null);
    select subtotal_cents, shipping_cents, discount_cents, total_cents into v_row
      from public.orders where id = (v_demo->>'order_id')::uuid;
    if (v_row.subtotal_cents, v_row.shipping_cents, v_row.discount_cents, v_row.total_cents)
       is distinct from ((v_quote->>'subtotal_cents')::int, (v_quote->>'shipping_cents')::int,
                         (v_quote->>'discount_cents')::int, (v_quote->>'total_cents')::int) then
      raise exception 'FAIL: quote and demo order differ for "%": % vs %', v_code, v_quote, v_row;
    end if;
  end loop;

  v_quote := public.create_checkout_quote(v_items, 'MXN', '');
  perform public.place_stripe_checkout('evt_cot_1', (v_quote->>'id')::uuid,
    '{"order_number":"ORD-COT00001","total_cents":1,"stripe_payment_intent_id":"pi_cot","customer_email":"cotizacion@example.com"}');
  if (select sum(s.total_cents) from public.shipments s join public.orders o on o.id = s.order_id
       where o.stripe_payment_intent_id = 'pi_cot') <> (v_quote->>'total_cents')::int then
    raise exception 'FAIL: package totals do not add up to the quote';
  end if;
end $$;

rollback;
