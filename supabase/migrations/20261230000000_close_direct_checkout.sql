-- El pedido simulado y la cotización solo se piden a través del servidor, que aplica el
-- límite por visitante. Las funciones server_* las siguen llamando como propietarias.
revoke execute on function public.place_demo_order(jsonb, text, text, text, jsonb) from public, anon, authenticated;
revoke execute on function public.create_checkout_quote(jsonb, text, text) from public, anon, authenticated;
