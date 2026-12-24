-- Las columnas que dan control sobre un pedido no se leen con la sesión de un usuario.
--
-- Un vendedor con un artículo en un pedido puede leer la fila completa (RLS no distingue
-- columnas), y con `demo_token` podía actuar como el comprador sobre los envíos de ese pedido.
-- Se concede SELECT columna por columna, sin `demo_token` ni `stripe_payment_intent_id`.
--
-- OJO: una columna nueva de `orders` necesita su propio `grant select (...)`.

do $$
declare
  v_columns text;
begin
  select string_agg(quote_ident(column_name), ', ' order by ordinal_position)
    into v_columns
    from information_schema.columns
   where table_schema = 'public' and table_name = 'orders'
     and column_name not in ('demo_token', 'stripe_payment_intent_id');

  revoke select on public.orders from anon, authenticated;
  execute format('grant select (%s) on public.orders to anon, authenticated', v_columns);
end $$;

-- El reembolso (panel de administración) necesita el identificador del pago.
create or replace function public.admin_order_payment_intent(p_order uuid)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Only an administrator can read payment ids' using errcode = '42501';
  end if;
  return (select stripe_payment_intent_id from public.orders where id = p_order);
end;
$$;

revoke all on function public.admin_order_payment_intent(uuid) from public, anon;
grant execute on function public.admin_order_payment_intent(uuid) to authenticated;
