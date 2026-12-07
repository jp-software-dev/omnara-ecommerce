-- Nexo · Cupones por tienda (parte 1): tabla business_coupons con seguridad por filas.
-- Aditiva e idempotente. No cambia promo_codes ni ninguna función existente.
--
-- Un cupón de tienda descuenta solo sobre el subtotal de ESA tienda. Cada vendedor gestiona los de
-- su tienda, el administrador todos, y nadie más puede leer la tabla. Un código no puede existir a
-- la vez como código global (promo_codes) y como cupón de tienda, ni repetirse entre tiendas
-- distintas, para que el código que escribe el comprador siempre signifique una sola cosa.

create table if not exists public.business_coupons (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  code text not null check (code ~ '^[A-Z0-9_-]{3,30}$'),
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value numeric not null check (discount_value > 0),
  min_order_cents integer not null default 0 check (min_order_cents >= 0),
  expires_at timestamptz,
  usage_limit integer check (usage_limit is null or usage_limit > 0),
  times_used integer not null default 0 check (times_used >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (business_id, code),
  check (discount_type <> 'percentage' or discount_value <= 100)
);

create unique index if not exists business_coupons_code_uidx on public.business_coupons (code);
create index if not exists business_coupons_business_idx on public.business_coupons (business_id);

alter table public.business_coupons enable row level security;

drop policy if exists business_coupons_select on public.business_coupons;
create policy business_coupons_select on public.business_coupons for select to authenticated
  using (
    (select private.is_admin())
    or exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid()))
  );

drop policy if exists business_coupons_insert on public.business_coupons;
create policy business_coupons_insert on public.business_coupons for insert to authenticated
  with check (
    (select private.is_admin())
    or exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid()))
  );

drop policy if exists business_coupons_update on public.business_coupons;
create policy business_coupons_update on public.business_coupons for update to authenticated
  using (
    (select private.is_admin())
    or exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid()))
  )
  with check (
    (select private.is_admin())
    or exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid()))
  );

drop policy if exists business_coupons_delete on public.business_coupons;
create policy business_coupons_delete on public.business_coupons for delete to authenticated
  using (
    (select private.is_admin())
    or exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid()))
  );

revoke all on public.business_coupons from anon, authenticated;
grant select, delete on public.business_coupons to authenticated;
-- Column privileges: a seller can neither start a coupon with uses already counted nor edit the usage
-- counter or move a coupon to another store. The counter only changes inside the order functions.
grant insert (business_id, code, discount_type, discount_value, min_order_cents, expires_at, usage_limit, is_active)
  on public.business_coupons to authenticated;
grant update (code, discount_type, discount_value, min_order_cents, expires_at, usage_limit, is_active)
  on public.business_coupons to authenticated;

-- Codes are stored in upper case and cannot reuse a platform code.
create or replace function private.business_coupons_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.code := upper(btrim(new.code));
  if exists (select 1 from public.promo_codes p where p.code = new.code) then
    raise exception 'That code is already a platform promo code';
  end if;
  return new;
end;
$$;

drop trigger if exists business_coupons_guard on public.business_coupons;
create trigger business_coupons_guard
  before insert or update on public.business_coupons
  for each row execute function private.business_coupons_guard();

-- The other direction: a new platform code cannot reuse a store coupon's code.
create or replace function private.promo_codes_no_store_clash()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.business_coupons c where c.code = upper(btrim(new.code))) then
    raise exception 'That code is already a store coupon';
  end if;
  return new;
end;
$$;

drop trigger if exists promo_codes_no_store_clash on public.promo_codes;
create trigger promo_codes_no_store_clash
  before insert on public.promo_codes
  for each row execute function private.promo_codes_no_store_clash();

-- Which store coupon an order used, so a full refund can give the use back.
alter table public.orders
  add column if not exists store_coupon_id uuid references public.business_coupons(id) on delete set null;
