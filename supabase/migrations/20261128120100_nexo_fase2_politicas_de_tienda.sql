-- Nexo · Fase 2: políticas de envío y devolución por tienda
-- Un valor nulo en shipping_cost_mxn_cents significa usar el costo general de la plataforma.

alter table public.businesses
  add column if not exists shipping_cost_mxn_cents integer,
  add column if not exists shipping_prep_days_min integer not null default 1,
  add column if not exists shipping_prep_days_max integer not null default 2,
  add column if not exists return_window_days integer not null default 14,
  add column if not exists return_shipping_paid_by text not null default 'buyer';

alter table public.businesses
  drop constraint if exists businesses_shipping_cost_check,
  drop constraint if exists businesses_prep_days_check,
  drop constraint if exists businesses_return_window_check,
  drop constraint if exists businesses_return_paid_by_check,
  add constraint businesses_shipping_cost_check
    check (shipping_cost_mxn_cents is null or shipping_cost_mxn_cents >= 0),
  add constraint businesses_prep_days_check
    check (shipping_prep_days_min >= 0 and shipping_prep_days_max >= shipping_prep_days_min),
  add constraint businesses_return_window_check
    check (return_window_days between 0 and 90),
  add constraint businesses_return_paid_by_check
    check (return_shipping_paid_by in ('buyer', 'seller'));
