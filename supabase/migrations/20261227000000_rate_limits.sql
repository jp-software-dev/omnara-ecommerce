-- Límite de peticiones por visitante para el pedido simulado y la cotización de Stripe.
-- El servidor llama a estas funciones con la clave de servicio e indica quién es el visitante
-- (un hash de su IP). Solo suma; no quita todavía el acceso directo a las funciones originales.

create table if not exists private.rate_limits (
  bucket text not null,
  client text not null,
  window_start timestamptz not null,
  hits integer not null default 1,
  primary key (bucket, client, window_start)
);

create or replace function private.hit_rate_limit(p_bucket text, p_client text, p_max integer, p_window_seconds integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_start timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_hits integer;
begin
  if coalesce(p_client, '') = '' then
    raise exception 'Invalid client';
  end if;
  delete from private.rate_limits where window_start < now() - interval '1 day';
  insert into private.rate_limits as r (bucket, client, window_start)
  values (p_bucket, p_client, v_start)
  on conflict (bucket, client, window_start) do update set hits = r.hits + 1
  returning hits into v_hits;
  if v_hits > p_max then
    raise exception 'Too many requests';
  end if;
end;
$$;

-- El pedido usa auth.uid(): se le indica el usuario que el servidor ya verificó.
create or replace function public.server_place_demo_order(
  p_client text, p_user uuid, p_items jsonb, p_currency text, p_email text, p_promo text, p_ship jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform private.hit_rate_limit('pedido', p_client, 5, 3600);
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('request.jwt.claims',
    case when p_user is null then '{"role":"anon"}'
         else json_build_object('sub', p_user, 'role', 'authenticated')::text end, true);
  return public.place_demo_order(p_items, p_currency, p_email, p_promo, p_ship);
end;
$$;

create or replace function public.server_create_checkout_quote(
  p_client text, p_items jsonb, p_currency text, p_promo text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform private.hit_rate_limit('cotizacion', p_client, 30, 600);
  return public.create_checkout_quote(p_items, p_currency, p_promo);
end;
$$;

revoke all on function private.hit_rate_limit(text, text, integer, integer) from public, anon, authenticated;
revoke all on function public.server_place_demo_order(text, uuid, jsonb, text, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.server_create_checkout_quote(text, jsonb, text, text) from public, anon, authenticated;
grant execute on function public.server_place_demo_order(text, uuid, jsonb, text, text, text, jsonb) to service_role;
grant execute on function public.server_create_checkout_quote(text, jsonb, text, text) to service_role;
