-- Cotización del checkout de Stripe calculada en la base, con las mismas reglas que el pago
-- simulado (envío por tienda, cupón de tienda o de la plataforma). Se guarda y a Stripe solo
-- viaja su identificador: los metadatos tienen un límite de 500 caracteres por valor.

create table if not exists public.checkout_quotes (
  id uuid primary key default gen_random_uuid(),
  quote jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.checkout_quotes enable row level security;
-- sin políticas: solo la leen las funciones y el rol de servicio

create or replace function public.create_checkout_quote(p_items jsonb, p_currency text, p_promo text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  st app_settings%rowtype;
  v_cur text := case when upper(coalesce(p_currency, 'MXN')) = 'USD' then 'USD' else 'MXN' end;
  v_rate numeric;
  v_item jsonb;
  v record;
  v_qty integer;
  v_unit_mxn integer;
  v_unit integer;
  v_lines jsonb := '[]'::jsonb;
  v_subtotal integer := 0;
  v_shipping integer;
  v_flat integer;
  v_threshold integer;
  v_groups jsonb;
  v_promo jsonb;
  v_code text;
  v_discount integer := 0;
  v_coupon uuid;
  v_coupon_owner uuid;
  v_quote jsonb;
  v_id uuid;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'Invalid items';
  end if;
  select * into st from app_settings where id = 1;
  v_rate := greatest(st.usd_exchange_rate, 0.0001);

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty < 1 or v_qty > 20 then
      raise exception 'Invalid quantity';
    end if;
    select pv.id, pv.stock_quantity, p.name, p.vendor_id,
           coalesce(pv.price_override_mxn_cents, p.base_price_mxn_cents) as price
      into v
      from product_variants pv join products p on p.id = pv.product_id
     where pv.id = (v_item->>'variant_id')::uuid and p.status = 'active';
    if not found then raise exception 'Product not available'; end if;
    if v.stock_quantity < v_qty then raise exception 'Out of stock'; end if;

    v_unit_mxn := v.price;
    v_unit := case when v_cur = 'USD' then round(v_unit_mxn / v_rate)::integer else v_unit_mxn end;
    v_subtotal := v_subtotal + v_unit * v_qty;
    v_lines := v_lines || jsonb_build_object('v', v.id, 'q', v_qty, 'p', v_unit, 'mxn', v_unit_mxn,
                                             'vendor_id', v.vendor_id, 'name', v.name);
  end loop;

  v_flat := case when v_cur = 'USD' then round(9900 / v_rate)::integer else 9900 end;
  v_threshold := case when v_cur = 'USD'
                      then round(st.free_shipping_threshold_mxn_cents / v_rate)::integer
                      else st.free_shipping_threshold_mxn_cents end;
  select jsonb_agg(jsonb_build_object('seller', g.seller, 'amount', g.amount,
                                      'ship', case when g.amount >= v_threshold then 0 else g.cost end)
                   order by g.seller)
    into v_groups
    from (
      select coalesce(l->>'vendor_id', 'platform') as seller,
             sum((l->>'p')::integer * (l->>'q')::integer)::integer as amount,
             coalesce(
               case when max(b.shipping_cost_mxn_cents) is null then null
                    when v_cur = 'USD' then round(max(b.shipping_cost_mxn_cents) / v_rate)::integer
                    else max(b.shipping_cost_mxn_cents) end,
               v_flat) as cost
        from jsonb_array_elements(v_lines) l
        left join businesses b on b.owner_id = nullif(l->>'vendor_id', '')::uuid
       group by 1
    ) g;
  select sum((x->>'ship')::integer)::integer into v_shipping from jsonb_array_elements(v_groups) x;

  if nullif(btrim(coalesce(p_promo, '')), '') is not null then
    select public.validate_coupon(p_promo, jsonb_agg(jsonb_build_object(
             'vendor_id', l->>'vendor_id', 'amount_mxn', (l->>'mxn')::integer * (l->>'q')::integer)))
      into v_promo
      from jsonb_array_elements(v_lines) l;
    if (v_promo->>'valid')::boolean then
      v_discount := (v_promo->>'discountCents')::integer;
      if v_cur = 'USD' then v_discount := round(v_discount / v_rate)::integer; end if;
      v_discount := least(v_discount, v_subtotal);
      v_code := upper(btrim(p_promo));
      if v_promo ? 'storeCouponId' then
        v_coupon := (v_promo->>'storeCouponId')::uuid;
        select owner_id into v_coupon_owner from businesses where id = (v_promo->>'businessId')::uuid;
      end if;
    end if;
  end if;

  v_quote := jsonb_build_object(
    'currency', v_cur, 'lines', v_lines, 'groups', v_groups, 'subtotal_cents', v_subtotal,
    'shipping_cents', v_shipping, 'discount_cents', v_discount, 'promo_code', v_code,
    'store_coupon_id', v_coupon, 'store_owner_id', v_coupon_owner,
    'total_cents', greatest(v_subtotal - v_discount, 0) + v_shipping);

  delete from checkout_quotes where created_at < now() - interval '7 days';
  insert into checkout_quotes (quote) values (v_quote) returning id into v_id;
  return v_quote || jsonb_build_object('id', v_id);
end;
$$;

revoke all on function public.create_checkout_quote(jsonb, text, text) from public;
grant execute on function public.create_checkout_quote(jsonb, text, text) to anon, authenticated;

create or replace function public.place_stripe_checkout(p_event_id text, p_quote_id uuid, p_order jsonb)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  q jsonb;
  v_new boolean;
  v_order uuid;
  v_group jsonb;
  v_disc integer;
  v_alloc integer := 0;
  v_i integer := 0;
begin
  select quote into q from checkout_quotes where id = p_quote_id;
  if not found then raise exception 'Unknown quote'; end if;

  perform pg_advisory_xact_lock(hashtext(p_order->>'stripe_payment_intent_id'));
  v_new := not exists (select 1 from orders where stripe_payment_intent_id = p_order->>'stripe_payment_intent_id');

  v_order := public.place_stripe_order(
    p_event_id,
    p_order || jsonb_build_object(
      'currency', q->>'currency', 'subtotal_cents', q->'subtotal_cents', 'shipping_cents', q->'shipping_cents',
      'discount_cents', q->'discount_cents', 'promo_code', q->>'promo_code'),
    q->'lines');
  if not v_new then return v_order; end if;

  if q->>'store_coupon_id' is not null then
    update orders set store_coupon_id = (q->>'store_coupon_id')::uuid where id = v_order;
    update business_coupons set times_used = times_used + 1 where id = (q->>'store_coupon_id')::uuid;
  end if;

  for v_group in select * from jsonb_array_elements(q->'groups') loop
    v_i := v_i + 1;
    v_disc := case
      when q->>'store_coupon_id' is not null
        then case when v_group->>'seller' = q->>'store_owner_id' then (q->>'discount_cents')::integer else 0 end
      when v_i = jsonb_array_length(q->'groups') then (q->>'discount_cents')::integer - v_alloc
      else floor((q->>'discount_cents')::numeric * (v_group->>'amount')::integer
                 / greatest((q->>'subtotal_cents')::integer, 1))::integer
    end;
    v_alloc := v_alloc + v_disc;
    update shipments
       set subtotal_cents = (v_group->>'amount')::integer,
           shipping_cents = (v_group->>'ship')::integer,
           discount_cents = v_disc,
           total_cents = (v_group->>'amount')::integer - v_disc + (v_group->>'ship')::integer
     where order_id = v_order
       and coalesce(vendor_id::text, 'platform') = v_group->>'seller';
  end loop;

  return v_order;
end;
$$;

revoke all on function public.place_stripe_checkout(text, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.place_stripe_checkout(text, uuid, jsonb) to service_role;
