-- Nexo · Fase 4 (parte 1): totales de cada envío (paquete) y relleno de los que ya existen.
-- Aditiva e idempotente: agrega columnas con default 0 y solo rellena envíos que siguen en ceros.
--
-- Cada paquete guarda su subtotal, su envío, su parte del descuento y su total. La suma de los
-- total_cents de los envíos de un pedido es igual a orders.total_cents. El descuento se reparte en
-- proporción al subtotal de cada paquete (el resto del redondeo, al último); el envío de los
-- pedidos ya existentes se reparte entre los paquetes que no alcanzaron el envío gratis.

alter table public.shipments
  add column if not exists subtotal_cents integer not null default 0,
  add column if not exists shipping_cents integer not null default 0,
  add column if not exists discount_cents integer not null default 0,
  add column if not exists total_cents integer not null default 0;

with thr as (
  select free_shipping_threshold_mxn_cents as mxn, greatest(usd_exchange_rate, 0.0001) as rate
    from public.app_settings where id = 1
),
base as (
  select s.id as shipment_id,
         s.order_id,
         coalesce(sum(oi.unit_price_cents * oi.quantity), 0)::bigint as amt,
         o.shipping_cents as o_ship,
         o.discount_cents as o_disc,
         case when o.currency = 'USD' then round(t.mxn / t.rate) else t.mxn end as thr_cur
    from public.shipments s
    join public.orders o on o.id = s.order_id
    cross join thr t
    left join public.order_items oi on oi.shipment_id = s.id
   where s.subtotal_cents = 0 and s.shipping_cents = 0 and s.discount_cents = 0 and s.total_cents = 0
   group by s.id, s.order_id, o.shipping_cents, o.discount_cents, o.currency, t.mxn, t.rate
),
w as (
  select b.*,
         case when b.amt < b.thr_cur then 1 else 0 end as ship_w,
         row_number() over (partition by b.order_id order by b.shipment_id) as rn,
         count(*) over (partition by b.order_id) as n
    from base b
),
w2 as (
  select w.*,
         case when sum(w.ship_w) over (partition by w.order_id) = 0
              then greatest(w.amt, case when sum(w.amt) over (partition by w.order_id) = 0 then 1 else 0 end)
              else w.ship_w end as sw,
         greatest(w.amt, case when sum(w.amt) over (partition by w.order_id) = 0 then 1 else 0 end) as dw
    from w
),
alloc as (
  select w2.*,
         sum(sw) over (partition by order_id) as sum_sw,
         sum(dw) over (partition by order_id) as sum_dw
    from w2
),
fl as (
  select a.*,
         floor(a.o_ship::numeric * a.sw / a.sum_sw)::bigint as ship_fl,
         floor(a.o_disc::numeric * a.dw / a.sum_dw)::bigint as disc_fl
    from alloc a
),
fin as (
  select f.*,
         case when f.rn = f.n
              then f.o_ship - coalesce(sum(f.ship_fl) over (partition by f.order_id order by f.rn rows between unbounded preceding and 1 preceding), 0)
              else f.ship_fl end as ship_final,
         case when f.rn = f.n
              then f.o_disc - coalesce(sum(f.disc_fl) over (partition by f.order_id order by f.rn rows between unbounded preceding and 1 preceding), 0)
              else f.disc_fl end as disc_final
    from fl f
)
update public.shipments s
   set subtotal_cents = fin.amt::integer,
       shipping_cents = fin.ship_final::integer,
       discount_cents = fin.disc_final::integer,
       total_cents = (fin.amt - fin.disc_final + fin.ship_final)::integer
  from fin
 where fin.shipment_id = s.id;
