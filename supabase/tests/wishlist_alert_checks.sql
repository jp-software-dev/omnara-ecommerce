-- Comprueba los avisos de favoritos. Siempre se revierte; falla con "FAIL:".
begin;

do $$
declare
  v_user uuid;
  v_product uuid;
  v_before integer;
  v_count integer;
begin
  select id into v_user from public.profiles where role = 'customer' limit 1;
  select id into v_product from public.products where status = 'active' and base_price_mxn_cents > 100 limit 1;
  delete from public.notifications where user_id = v_user;
  insert into public.wishlists (user_id, product_id) values (v_user, v_product) on conflict do nothing;

  update public.products set base_price_mxn_cents = base_price_mxn_cents + 100 where id = v_product;
  select count(*) into v_before from public.notifications where user_id = v_user;
  if v_before <> 0 then raise exception 'FAIL: a price rise must not notify'; end if;

  update public.products set base_price_mxn_cents = base_price_mxn_cents - 100 where id = v_product;
  update public.products set base_price_mxn_cents = base_price_mxn_cents - 1 where id = v_product;
  select count(*) into v_count from public.notifications where user_id = v_user and kind = 'wishlist';
  if v_count <> 1 then raise exception 'FAIL: expected one unread alert, got %', v_count; end if;

  delete from public.notifications where user_id = v_user;
  update public.product_variants set stock_quantity = 0 where product_id = v_product;
  update public.product_variants set stock_quantity = 3
   where id = (select id from public.product_variants where product_id = v_product limit 1);
  select count(*) into v_count from public.notifications where user_id = v_user and kind = 'wishlist';
  if v_count <> 1 then raise exception 'FAIL: restock did not notify, got %', v_count; end if;
end $$;

rollback;
