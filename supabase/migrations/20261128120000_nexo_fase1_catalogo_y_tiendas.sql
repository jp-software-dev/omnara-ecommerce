-- Nexo · Fase 1: catálogo y tiendas
-- Solo agrega cosas; no borra ni cambia datos. Se puede ejecutar más de una vez.

-- 1. Productos: condición (nuevo / segunda mano) y precio de referencia para ofertas
alter table public.products
  add column if not exists item_condition text not null default 'new',
  add column if not exists condition_note text,
  add column if not exists compare_at_price_mxn_cents integer;

alter table public.products
  drop constraint if exists products_item_condition_check,
  drop constraint if exists products_compare_at_price_check,
  add constraint products_item_condition_check
    check (item_condition in ('new', 'used')),
  add constraint products_compare_at_price_check
    check (compare_at_price_mxn_cents is null or compare_at_price_mxn_cents > base_price_mxn_cents);

-- 2. Tiendas: lema, tipo, verificación, ubicación y marca de tienda oficial
alter table public.businesses
  add column if not exists tagline text,
  add column if not exists seller_type text not null default 'professional',
  add column if not exists verified_at timestamptz,
  add column if not exists city text,
  add column if not exists state text,
  add column if not exists is_official boolean not null default false;

alter table public.businesses
  drop constraint if exists businesses_seller_type_check,
  add constraint businesses_seller_type_check
    check (seller_type in ('professional', 'individual'));

-- Un vendedor puede editar su tienda, pero no verificarse, cambiar su tipo ni marcarse
-- como oficial: esos tres campos solo los cambia un administrador.
create or replace function public.businesses_protect_admin_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is not null
     and not exists (
       select 1 from public.profiles p
       where p.id = auth.uid() and p.role = 'admin'
     )
  then
    new.verified_at := old.verified_at;
    new.is_official := old.is_official;
    new.seller_type := old.seller_type;
  end if;
  return new;
end;
$$;

drop trigger if exists businesses_protect_admin_fields on public.businesses;
create trigger businesses_protect_admin_fields
  before update on public.businesses
  for each row execute function public.businesses_protect_admin_fields();

-- 3. Seguir tiendas
create table if not exists public.business_follows (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  business_id uuid not null references public.businesses (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, business_id)
);

create index if not exists business_follows_business_idx
  on public.business_follows (business_id);

alter table public.business_follows enable row level security;

drop policy if exists "follows_select_own" on public.business_follows;
create policy "follows_select_own" on public.business_follows
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "follows_insert_own" on public.business_follows;
create policy "follows_insert_own" on public.business_follows
  for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists "follows_delete_own" on public.business_follows;
create policy "follows_delete_own" on public.business_follows
  for delete to authenticated using (user_id = (select auth.uid()));

-- El conteo de seguidores es público, pero no quién sigue a quién.
create or replace function public.business_followers_count(p_business_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.business_follows where business_id = p_business_id;
$$;

grant execute on function public.business_followers_count(uuid) to anon, authenticated;

-- 4. Calificación por producto (igual que business_ratings, pero por producto)
create or replace view public.product_ratings
with (security_invoker = true) as
select
  r.product_id,
  count(*)::integer as review_count,
  round(avg(r.rating)::numeric, 2) as avg_rating
from public.reviews r
where r.is_hidden = false
group by r.product_id;

grant select on public.product_ratings to anon, authenticated;
