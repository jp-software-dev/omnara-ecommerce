-- Nexo · Carrito guardado en la base de datos.
-- Aditiva e idempotente. Las tablas carts y cart_items ya existen (con seguridad por filas: solo el
-- dueño) y están vacías; aquí se garantiza UN carrito por usuario y se agrega save_my_cart, que
-- reemplaza de forma atómica las líneas del carrito de quien tiene sesión.
--
-- Se invoca con los permisos de quien llama (security invoker): las políticas de carts y
-- cart_items siguen decidiendo quién puede qué. Las cantidades se limitan al stock y se omiten
-- las variantes agotadas o de productos que ya no están activos.

create unique index if not exists carts_one_per_user
  on public.carts (user_id) where user_id is not null;

create or replace function public.save_my_cart(p_items jsonb)
returns void
language plpgsql
security invoker
set search_path = 'public'
as $$
declare
  uid uuid := auth.uid();
  v_cart uuid;
begin
  if uid is null then
    raise exception 'Not signed in';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 50 then
    raise exception 'Invalid items';
  end if;

  insert into public.carts (user_id) values (uid)
  on conflict (user_id) where user_id is not null do update set updated_at = now()
  returning id into v_cart;

  delete from public.cart_items where cart_id = v_cart;

  insert into public.cart_items (cart_id, variant_id, quantity)
  select v_cart, pv.id, least(greatest(x.quantity, 1), pv.stock_quantity)
    from (
      select (l->>'variant_id')::uuid as variant_id, sum(greatest((l->>'quantity')::integer, 1))::integer as quantity
        from jsonb_array_elements(p_items) l
       group by 1
    ) x
    join public.product_variants pv on pv.id = x.variant_id
    join public.products p on p.id = pv.product_id and p.status = 'active'
   where pv.stock_quantity > 0;
end;
$$;

revoke all on function public.save_my_cart(jsonb) from public, anon;
grant execute on function public.save_my_cart(jsonb) to authenticated;
