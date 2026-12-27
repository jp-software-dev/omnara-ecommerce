-- Aviso dentro del sitio cuando un producto en favoritos baja de precio o vuelve a haber
-- existencias. No envía correos.

alter table public.notifications drop constraint if exists notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check
  check (kind in ('shipment_update', 'new_sale', 'wishlist'));

create or replace function private.notify_wishlist(p_product uuid, p_body_es text, p_body_en text)
returns void language sql security definer set search_path = '' as $$
  insert into public.notifications (user_id, kind, title, body, link)
  select w.user_id, 'wishlist', p.name, jsonb_build_object('es', p_body_es, 'en', p_body_en), '/producto/' || p.slug
    from public.wishlists w
    join public.products p on p.id = w.product_id
   where p.id = p_product and p.status = 'active'
     -- mientras haya un aviso sin leer del mismo producto no se repite
     and not exists (
       select 1 from public.notifications n
        where n.user_id = w.user_id and n.kind = 'wishlist' and n.read_at is null and n.link = '/producto/' || p.slug
     );
$$;

create or replace function private.wishlist_price_drop()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.base_price_mxn_cents < old.base_price_mxn_cents then
    perform private.notify_wishlist(new.id, 'Bajó de precio.', 'The price went down.');
  end if;
  return new;
end;
$$;

create or replace function private.wishlist_restock()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.stock_quantity = 0 and new.stock_quantity > 0 and not exists (
    select 1 from public.product_variants v
     where v.product_id = new.product_id and v.id <> new.id and v.stock_quantity > 0
  ) then
    perform private.notify_wishlist(new.product_id, 'Vuelve a haber existencias.', 'Back in stock.');
  end if;
  return new;
end;
$$;

revoke all on function private.notify_wishlist(uuid, text, text) from public, anon, authenticated;
revoke all on function private.wishlist_price_drop() from public, anon, authenticated;
revoke all on function private.wishlist_restock() from public, anon, authenticated;

drop trigger if exists wishlist_price_drop on public.products;
create trigger wishlist_price_drop after update of base_price_mxn_cents on public.products
  for each row execute function private.wishlist_price_drop();

drop trigger if exists wishlist_restock on public.product_variants;
create trigger wishlist_restock after update of stock_quantity on public.product_variants
  for each row execute function private.wishlist_restock();
