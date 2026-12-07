-- Nexo · Fase 4 (parte 2): place_demo_order cobra a cada tienda su propio costo de envío.
-- create or replace: conserva todo el comportamiento vigente (demo habilitado, correo, límites por
-- hora, stock con bloqueo, USD, promo, token, movimientos de inventario) y cambia solo:
--   * el envío de cada paquete = businesses.shipping_cost_mxn_cents de la tienda si no es nulo,
--     si es nulo la tarifa general de 9900 (Omnara usa siempre la general); sigue el envío gratis
--     para el paquete cuya parte del carrito alcanza el umbral de app_settings;
--   * al terminar, llena subtotal/envío/descuento/total de cada envío (suma = orders.total_cents).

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
      'variant_id', v.id, 'qty', v_qty, 'unit', v_unit, 'vendor_id', v.vendor_id,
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
    v_promo := public.validate_promo_code(p_promo, v_subtotal_mxn);
    if (v_promo->>'valid')::boolean then
      v_discount := (v_promo->>'discountCents')::integer;
      if v_cur = 'USD' then
        v_discount := round(v_discount / v_rate)::integer;
      end if;
      v_discount := least(v_discount, v_subtotal);
      v_promo_code := upper(btrim(p_promo));
      update promo_codes set times_used = times_used + 1 where code = v_promo_code;
    end if;
  end if;

  v_total := greatest(v_subtotal - v_discount, 0) + v_shipping;
  v_number := 'DEMO-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));

  insert into orders (
    order_number, user_id, status, currency, subtotal_cents, shipping_cents, discount_cents,
    promo_code, total_cents, shipping_address_snapshot, payment_method, customer_email, demo_token
  ) values (
    v_number, uid, 'paid', v_cur, v_subtotal, v_shipping, v_discount,
    v_promo_code, v_total, p_ship, 'demo', coalesce(v_email, private.email_of(uid)), v_token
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
    v_disc := case when v_i = v_n then v_discount - v_alloc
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
