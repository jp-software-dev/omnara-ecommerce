-- Nexo · Finanzas de los paneles: ventas brutas por día de un vendedor
-- Solo agrega una función; no cambia datos. Se puede ejecutar más de una vez.
--
-- Cuenta lo mismo que seller_balance como "venta" (pedidos pagados, enviados o completados;
-- USD convertido con el tipo de cambio de app_settings), pero sin esperar a la entrega ni
-- descontar liquidaciones: es el volumen vendido por día, para la gráfica del panel.
-- Devuelve un renglón por día (zona horaria de la Ciudad de México), con 0 en los días sin ventas.

create or replace function public.seller_sales_by_day(p_vendor uuid default null, p_days integer default 7)
returns table (day date, gross_mxn_cents bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_vendor uuid := coalesce(p_vendor, auth.uid());
  v_days integer := least(greatest(coalesce(p_days, 7), 1), 90);
  v_rate numeric;
  v_today date := (now() at time zone 'America/Mexico_City')::date;
begin
  if auth.uid() is null or (v_vendor <> auth.uid() and not private.is_admin()) then
    raise exception 'Not allowed';
  end if;

  select s.usd_exchange_rate into v_rate from public.app_settings s limit 1;

  return query
  select d.day::date,
         coalesce(sum(case when o.currency = 'USD'
                           then round(oi.unit_price_cents * oi.quantity * v_rate)
                           else oi.unit_price_cents * oi.quantity end), 0)::bigint
    from generate_series(v_today - (v_days - 1), v_today, interval '1 day') as d(day)
    left join public.orders o
      on (o.created_at at time zone 'America/Mexico_City')::date = d.day::date
     and o.status in ('paid', 'fulfilled', 'completed')
    left join public.order_items oi
      on oi.order_id = o.id
     and oi.vendor_id = v_vendor
   group by d.day
   order by d.day;
end;
$$;

revoke all on function public.seller_sales_by_day(uuid, integer) from public, anon;
grant execute on function public.seller_sales_by_day(uuid, integer) to authenticated;
