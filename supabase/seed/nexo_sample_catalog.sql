-- Optional sample data for the Nexo screens (store tagline/city, a used product, two offers).
-- This is NOT a migration: run it by hand only if you want the redesigned screens to show
-- these fields with example values.
--
-- WARNING: it marks every store as VERIFIED (verified_at = now() where it is empty) with
-- example data. Do not run it on a database where verification must mean a real review.
--
-- Idempotent: it only fills empty fields and only picks products that are not already
-- marked, so running it again changes nothing.

begin;

-- 1. Stores: tagline, city and state only where they are empty; verified where not yet.
update public.businesses
   set tagline     = coalesce(tagline, 'Productos seleccionados con envío a todo México'),
       city        = coalesce(city, 'Ciudad de México'),
       state       = coalesce(state, 'CDMX'),
       verified_at = coalesce(verified_at, now());

-- 2. One active product as second-hand, with a condition note (only if none is used yet).
update public.products
   set item_condition = 'used',
       condition_note = coalesce(condition_note, 'Usado en buen estado: detalles mínimos de uso, funciona perfectamente.')
 where id = (
   select id from public.products
    where status = 'active'
      and not exists (select 1 from public.products where item_condition = 'used')
    order by created_at
    limit 1
 );

-- 3. Two active products on offer: reference price 25% above the current price
--    (only while fewer than two products have a reference price).
update public.products
   set compare_at_price_mxn_cents = round(base_price_mxn_cents * 1.25)
 where id in (
   select id from public.products
    where status = 'active'
      and compare_at_price_mxn_cents is null
      and item_condition = 'new'
      and base_price_mxn_cents > 0
    order by created_at desc
    limit greatest(0, 2 - (select count(*) from public.products where compare_at_price_mxn_cents is not null))
 );

commit;
