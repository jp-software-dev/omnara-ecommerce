-- El pedido de Stripe se crea en una sola transacción y cada evento se procesa una vez.

create table if not exists public.stripe_events (
  id text primary key,
  type text not null,
  payment_intent_id text,
  received_at timestamptz not null default now()
);
alter table public.stripe_events enable row level security;
drop policy if exists stripe_events_admin_read on public.stripe_events;
create policy stripe_events_admin_read on public.stripe_events
  for select to authenticated using ((select private.is_admin()));

-- p_order: columnas del pedido. p_items: [{"v": variante, "q": cantidad, "p": precio unitario}].
create or replace function public.place_stripe_order(p_event_id text, p_order jsonb, p_items jsonb)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_pi text := p_order->>'stripe_payment_intent_id';
  v_order uuid;
  v_wh uuid;
  v_item record;
  v record;
begin
  if v_pi is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Invalid order';
  end if;

  -- un solo proceso a la vez por pago: la sesión puede llegar en dos eventos distintos
  perform pg_advisory_xact_lock(hashtext(v_pi));

  insert into stripe_events (id, type, payment_intent_id)
  values (p_event_id, 'checkout', v_pi)
  on conflict (id) do nothing;

  select id into v_order from orders where stripe_payment_intent_id = v_pi;
  if found then
    return v_order;
  end if;

  insert into orders (
    order_number, user_id, status, currency, subtotal_cents, shipping_cents, discount_cents,
    promo_code, total_cents, shipping_address_snapshot, payment_method, stripe_payment_intent_id, customer_email
  ) values (
    p_order->>'order_number', nullif(p_order->>'user_id', '')::uuid, 'paid', p_order->>'currency',
    (p_order->>'subtotal_cents')::integer, (p_order->>'shipping_cents')::integer,
    (p_order->>'discount_cents')::integer, nullif(p_order->>'promo_code', ''),
    (p_order->>'total_cents')::integer, nullif(p_order->'shipping_address_snapshot', 'null'::jsonb),
    'card', v_pi, p_order->>'customer_email'
  ) returning id into v_order;

  select id into v_wh from warehouses where is_default order by created_at limit 1;

  -- en orden de variante para que dos pagos simultáneos no se bloqueen entre sí
  for v_item in
    select (x->>'v')::uuid as variant_id, (x->>'q')::integer as qty, (x->>'p')::integer as unit
      from jsonb_array_elements(p_items) x
     order by 1
  loop
    select pv.id, pv.size, pv.color, p.name, p.vendor_id into v
      from product_variants pv join products p on p.id = pv.product_id
     where pv.id = v_item.variant_id
       for update of pv;
    if not found then
      raise exception 'Unknown variant %', v_item.variant_id;
    end if;

    insert into order_items (order_id, variant_id, vendor_id, product_name_snapshot,
                             variant_attrs_snapshot, unit_price_cents, quantity)
    values (v_order, v.id, v.vendor_id, v.name,
            jsonb_build_object('size', v.size, 'color', v.color), v_item.unit, v_item.qty);

    -- el pago ya ocurrió: el inventario no baja de cero
    update product_variants set stock_quantity = greatest(stock_quantity - v_item.qty, 0) where id = v.id;

    insert into inventory_movements (variant_id, warehouse_id, quantity_change, reason, created_by)
    values (v.id, v_wh, -v_item.qty, 'sale', null);
  end loop;

  update promo_codes set times_used = times_used + 1 where code = nullif(p_order->>'promo_code', '');

  return v_order;
end;
$$;

revoke all on function public.place_stripe_order(text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.place_stripe_order(text, jsonb, jsonb) to service_role;
