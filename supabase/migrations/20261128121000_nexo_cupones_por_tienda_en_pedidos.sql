-- Nexo · Cupones por tienda (parte 2): el cupón de una tienda descuenta solo sobre el subtotal de esa tienda.
-- Reemplaza (create or replace), conservando todo su comportamiento actual:
--   * place_demo_order: usa validate_coupon (primero los códigos globales de promo_codes, igual que
--     antes; si el código no existe ahí, prueba los cupones de tienda). El descuento de un cupón de
--     tienda se asigna por completo al paquete de esa tienda.
--   * mark_return_refunded y cancel_shipment: al reembolsar el pedido completo devuelven el uso del
--     cupón que corresponda (global o de tienda). cancel_shipment calcula el reembolso de un paquete
--     con su propio descuento cuando el pedido usó un cupón de tienda.
-- validate_promo_code NO se toca.

create or replace function public.validate_coupon(p_code text, p_lines jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_total integer;
  v_global jsonb;
  c business_coupons%rowtype;
  v_owner uuid;
  v_store integer;
  v_discount integer;
begin
  select coalesce(sum((l->>'amount_mxn')::integer), 0)::integer into v_total
    from jsonb_array_elements(coalesce(p_lines, '[]'::jsonb)) l;
  v_global := public.validate_promo_code(p_code, v_total);
  if (v_global->>'valid')::boolean or v_global->>'reason' <> 'not_found' then
    return v_global;
  end if;

  select * into c from business_coupons where code = upper(btrim(coalesce(p_code, ''))) and is_active;
  if not found then
    return jsonb_build_object('valid', false, 'reason', 'not_found');
  end if;
  if c.expires_at is not null and c.expires_at < now() then
    return jsonb_build_object('valid', false, 'reason', 'expired');
  end if;
  if c.usage_limit is not null and c.times_used >= c.usage_limit then
    return jsonb_build_object('valid', false, 'reason', 'limit_reached');
  end if;

  select owner_id into v_owner from businesses where id = c.business_id;
  select coalesce(sum((l->>'amount_mxn')::integer), 0)::integer into v_store
    from jsonb_array_elements(coalesce(p_lines, '[]'::jsonb)) l
   where l->>'vendor_id' = v_owner::text;
  if v_store = 0 then
    return jsonb_build_object('valid', false, 'reason', 'wrong_store');
  end if;
  if v_store < c.min_order_cents then
    return jsonb_build_object('valid', false, 'reason', 'min_order');
  end if;

  if c.discount_type = 'percentage' then
    v_discount := round(v_store * c.discount_value / 100)::integer;
  else
    v_discount := round(c.discount_value)::integer;
  end if;

  return jsonb_build_object(
    'valid', true,
    'discountCents', least(v_discount, v_store),
    'discountType', c.discount_type,
    'storeCouponId', c.id,
    'businessId', c.business_id
  );
end;
$function$;

revoke all on function public.validate_coupon(text, jsonb) from public;
grant execute on function public.validate_coupon(text, jsonb) to anon, authenticated;

create or replace function public.place_demo_order(
  p_items jsonb, p_currency text, p_email text, p_promo text, p_ship jsonb
)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  st app_settings%rowtype;
  uid uuid := auth.uid();
  v_email text := lower(nullif(btrim(coalesce(p_email, '')), ''));
  v_cur text := case when upper(coalesce(p_currency, 'MXN')) = 'USD' then 'USD' else 'MXN' end;
  v_rate numeric;
  v_item jsonb;
  v_variant_id uuid;
  v_qty integer;
  v record;
  v_unit_mxn integer;
  v_unit integer;
  v_subtotal integer := 0;
  v_subtotal_mxn integer := 0;
  v_lines jsonb := '[]'::jsonb;
  v_flat integer;
  v_threshold integer;
  v_shipping integer;
  v_discount integer := 0;
  v_promo jsonb;
  v_promo_code text := null;
  v_total integer;
  v_order uuid;
  v_number text;
  v_token uuid := gen_random_uuid();
  v_wh uuid;
  v_line jsonb;
  v_groups jsonb;
  v_g jsonb;
  v_n integer;
  v_i integer := 0;
  v_alloc integer := 0;
  v_disc integer;
  v_mxn_lines jsonb;
  v_store_coupon uuid := null;
  v_store_owner uuid := null;
begin
  select * into st from app_settings where id = 1;
  if not coalesce(st.demo_payments_enabled, false) then
    raise exception 'Demo payments are disabled';
  end if;
  if uid is null and (v_email is null or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception 'A valid email is required';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'Invalid items';
  end if;
  if p_ship is not null and (jsonb_typeof(p_ship) <> 'object' or octet_length(p_ship::text) > 2000) then
    raise exception 'Invalid address';
  end if;

  if (select count(*) from orders
       where payment_method = 'demo' and created_at > now() - interval '1 hour'
         and ((uid is not null and user_id = uid) or (v_email is not null and customer_email = v_email))) >= 5 then
    raise exception 'Too many demo orders';
  end if;
  if (select count(*) from orders where payment_method = 'demo' and created_at > now() - interval '1 hour') >= 60 then
    raise exception 'Too many demo orders';
  end if;

  v_rate := greatest(st.usd_exchange_rate, 0.0001);

  for v_item in select * from jsonb_array_elements(p_items) loop
    begin
      v_variant_id := (v_item->>'variant_id')::uuid;
      v_qty := (v_item->>'quantity')::integer;
    exception when others then
      raise exception 'Invalid items';
    end;
    if v_qty is null or v_qty < 1 or v_qty > 20 then
      raise exception 'Invalid quantity';
    end if;

    select pv.id as id, pv.size as size, pv.color as color, pv.stock_quantity as stock_quantity,
           pv.price_override_mxn_cents as override_cents, p.base_price_mxn_cents as base_cents,
           p.name as name, p.vendor_id as vendor_id
      into v
      from product_variants pv
      join products p on p.id = pv.product_id
     where pv.id = v_variant_id and p.status = 'active'
       for update of pv;
    if not found then
      raise exception 'Product not available';
    end if;
    if v.stock_quantity < v_qty then
      raise exception 'Out of stock';
    end if;

    v_unit_mxn := coalesce(v.override_cents, v.base_cents);
    v_unit := case when v_cur = 'USD' then round(v_unit_mxn / v_rate)::integer else v_unit_mxn end;
    v_subtotal := v_subtotal + v_unit * v_qty;
    v_subtotal_mxn := v_subtotal_mxn + v_unit_mxn * v_qty;
    v_lines := v_lines || jsonb_build_object(
      'variant_id', v.id, 'qty', v_qty, 'unit', v_unit, 'unit_mxn', v_unit_mxn, 'vendor_id', v.vendor_id,
      'name', v.name, 'attrs', jsonb_build_object('size', v.size, 'color', v.color)
    );

    update product_variants set stock_quantity = stock_quantity - v_qty where id = v.id;
  end loop;

  v_flat := case when v_cur = 'USD' then round(9900 / v_rate)::integer else 9900 end;
  v_threshold := case when v_cur = 'USD'
                      then round(st.free_shipping_threshold_mxn_cents / v_rate)::integer
                      else st.free_shipping_threshold_mxn_cents end;
  -- one package per seller (products with no seller ship from Omnara). Each package pays its
  -- store's own shipping cost (the general rate when the store has none), or nothing when its
  -- own part of the cart reaches the free-shipping threshold.
  select coalesce(jsonb_agg(jsonb_build_object('seller', g.seller, 'amount', g.amount,
                                               'ship', case when g.amount >= v_threshold then 0 else g.cost end)
                            order by g.seller), '[]'::jsonb)
    into v_groups
    from (
      select coalesce(l->>'vendor_id', 'platform') as seller,
             sum((l->>'unit')::integer * (l->>'qty')::integer)::integer as amount,
             coalesce(
               case when max(b.shipping_cost_mxn_cents) is null then null
                    when v_cur = 'USD' then round(max(b.shipping_cost_mxn_cents) / v_rate)::integer
                    else max(b.shipping_cost_mxn_cents) end,
               v_flat) as cost
        from jsonb_array_elements(v_lines) l
        left join businesses b on b.owner_id = nullif(l->>'vendor_id', '')::uuid
       group by 1
    ) g;
  select coalesce(sum((x->>'ship')::integer), 0)::integer into v_shipping from jsonb_array_elements(v_groups) x;

  if nullif(btrim(coalesce(p_promo, '')), '') is not null then
    select coalesce(jsonb_agg(jsonb_build_object('vendor_id', l->>'vendor_id',
                                                 'amount_mxn', (l->>'unit_mxn')::integer * (l->>'qty')::integer)), '[]'::jsonb)
      into v_mxn_lines
      from jsonb_array_elements(v_lines) l;
    v_promo := public.validate_coupon(p_promo, v_mxn_lines);
    if (v_promo->>'valid')::boolean then
      v_discount := (v_promo->>'discountCents')::integer;
      if v_cur = 'USD' then
        v_discount := round(v_discount / v_rate)::integer;
      end if;
      v_discount := least(v_discount, v_subtotal);
      v_promo_code := upper(btrim(p_promo));
      if v_promo ? 'storeCouponId' then
        v_store_coupon := (v_promo->>'storeCouponId')::uuid;
        select b.owner_id into v_store_owner from businesses b where b.id = (v_promo->>'businessId')::uuid;
        update business_coupons set times_used = times_used + 1 where id = v_store_coupon;
      else
        update promo_codes set times_used = times_used + 1 where code = v_promo_code;
      end if;
    end if;
  end if;

  v_total := greatest(v_subtotal - v_discount, 0) + v_shipping;
  v_number := 'DEMO-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));

  insert into orders (
    order_number, user_id, status, currency, subtotal_cents, shipping_cents, discount_cents,
    promo_code, total_cents, shipping_address_snapshot, payment_method, customer_email, demo_token, store_coupon_id
  ) values (
    v_number, uid, 'paid', v_cur, v_subtotal, v_shipping, v_discount,
    v_promo_code, v_total, p_ship, 'demo', coalesce(v_email, private.email_of(uid)), v_token, v_store_coupon
  ) returning id into v_order;

  select id into v_wh from warehouses where is_default order by created_at limit 1;

  for v_line in select * from jsonb_array_elements(v_lines) loop
    insert into order_items (order_id, variant_id, vendor_id, product_name_snapshot,
                             variant_attrs_snapshot, unit_price_cents, quantity)
    values (v_order, (v_line->>'variant_id')::uuid, nullif(v_line->>'vendor_id', '')::uuid,
            v_line->'name', v_line->'attrs', (v_line->>'unit')::integer, (v_line->>'qty')::integer);

    insert into inventory_movements (variant_id, warehouse_id, quantity_change, reason, created_by)
    values ((v_line->>'variant_id')::uuid, v_wh, -(v_line->>'qty')::integer, 'sale', uid);
  end loop;

  -- totals of each package: the discount is shared in proportion to the subtotal (the rounding
  -- remainder goes to the last one), so the packages add up to the order total
  v_n := jsonb_array_length(v_groups);
  for v_g in select * from jsonb_array_elements(v_groups) loop
    v_i := v_i + 1;
    v_disc := case when v_store_coupon is not null
                        then (case when v_g->>'seller' = v_store_owner::text then v_discount else 0 end)
                   when v_i = v_n then v_discount - v_alloc
                   when v_subtotal = 0 then 0
                   else floor(v_discount::numeric * (v_g->>'amount')::integer / v_subtotal)::integer end;
    v_alloc := v_alloc + v_disc;
    update shipments
       set subtotal_cents = (v_g->>'amount')::integer,
           shipping_cents = (v_g->>'ship')::integer,
           discount_cents = v_disc,
           total_cents = (v_g->>'amount')::integer - v_disc + (v_g->>'ship')::integer
     where order_id = v_order
       and coalesce(vendor_id, '00000000-0000-0000-0000-000000000000'::uuid)
           = coalesce(nullif(v_g->>'seller', 'platform')::uuid, '00000000-0000-0000-0000-000000000000'::uuid);
  end loop;

  return jsonb_build_object('order_id', v_order, 'order_number', v_number, 'token', v_token);
end;
$function$;

create or replace function public.mark_return_refunded(p_id uuid, p_refund_id text)
returns void
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_order uuid;
  v_promo text;
  v_store_coupon uuid;
begin
  if not private.is_admin() then
    raise exception 'Only admins can record refunds';
  end if;
  if p_refund_id is null or btrim(p_refund_id) = '' then
    raise exception 'A refund id is required';
  end if;

  update return_requests
     set status = 'refunded', stripe_refund_id = p_refund_id, updated_at = now(), resolved_at = now()
   where id = p_id and status = 'approved'
   returning order_id into v_order;
  if not found then
    raise exception 'Return not found or not approved';
  end if;

  if not exists (
    select 1 from order_items oi
     where oi.order_id = v_order
       and not exists (
         select 1 from return_requests r where r.order_item_id = oi.id and r.status = 'refunded'
       )
  ) then
    update orders set status = 'refunded'
     where id = v_order and status in ('paid', 'fulfilled', 'completed')
     returning promo_code, store_coupon_id into v_promo, v_store_coupon;
    if found then
      if v_store_coupon is not null then
        update business_coupons set times_used = greatest(times_used - 1, 0) where id = v_store_coupon;
      elsif v_promo is not null then
        update promo_codes set times_used = greatest(times_used - 1, 0) where code = v_promo;
      end if;
    end if;
  end if;
end;
$function$;

create or replace function public.cancel_shipment(p_shipment uuid, p_token uuid default null::uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  uid uuid := auth.uid();
  s public.shipments%rowtype;
  o public.orders%rowtype;
  r record;
  v_wh uuid;
  v_gross numeric;
  v_refund integer;
  v_whole boolean;
  v_names jsonb;
begin
  select sh.* into s
    from public.shipments sh
    join public.orders ord on ord.id = sh.order_id
   where sh.id = p_shipment
     and ((uid is not null and ord.user_id = uid)
          or (p_token is not null and ord.demo_token = p_token))
   for update of sh;
  if not found then
    raise exception 'Shipment not found';
  end if;
  if s.status not in ('confirmed', 'preparing') then
    raise exception 'A shipment can only be cancelled before it ships';
  end if;
  select * into o from public.orders where id = s.order_id;

  perform private.record_shipment_event(p_shipment, 'cancelled', 'customer', uid, null);

  select id into v_wh from public.warehouses order by created_at limit 1;
  for r in select variant_id, quantity from public.order_items where shipment_id = p_shipment and variant_id is not null loop
    update public.product_variants set stock_quantity = stock_quantity + r.quantity where id = r.variant_id;
    insert into public.inventory_movements (variant_id, warehouse_id, quantity_change, reason, created_by)
    values (r.variant_id, v_wh, r.quantity, 'restock', uid);
  end loop;

  select coalesce(sum(unit_price_cents::numeric * quantity), 0), coalesce(jsonb_agg(product_name_snapshot order by id), '[]'::jsonb)
    into v_gross, v_names
    from public.order_items where shipment_id = p_shipment;
  if o.store_coupon_id is not null and s.subtotal_cents > 0 then
    -- a store coupon only discounts its own store's package
    v_refund := greatest(s.subtotal_cents - s.discount_cents, 0);
  elsif o.subtotal_cents > 0 then
    v_refund := round(v_gross * greatest(o.subtotal_cents - o.discount_cents, 0) / o.subtotal_cents)::integer;
  else
    v_refund := v_gross::integer;
  end if;

  v_whole := not exists (select 1 from public.shipments where order_id = o.id and status <> 'cancelled');
  if v_whole then
    v_refund := v_refund + o.shipping_cents;
    if o.store_coupon_id is not null then
      update public.business_coupons set times_used = greatest(times_used - 1, 0) where id = o.store_coupon_id;
    elsif o.promo_code is not null then
      update public.promo_codes set times_used = greatest(times_used - 1, 0) where code = o.promo_code;
    end if;
  end if;

  perform private.enqueue_email(
    coalesce(o.customer_email, private.email_of(o.user_id)),
    private.locale_of(o.user_id),
    'shipment_cancelled',
    jsonb_build_object('order_number', o.order_number, 'items', v_names, 'refund_cents', v_refund,
                       'currency', o.currency, 'whole_order', v_whole, 'for_seller', false)
  );
  perform private.enqueue_email(
    private.email_of(s.vendor_id),
    private.locale_of(s.vendor_id),
    'shipment_cancelled',
    jsonb_build_object('order_number', o.order_number, 'items', v_names, 'refund_cents', v_refund,
                       'currency', o.currency, 'whole_order', v_whole, 'for_seller', true)
  );

  return jsonb_build_object('refund_cents', v_refund, 'whole_order', v_whole, 'currency', o.currency);
end;
$function$;
