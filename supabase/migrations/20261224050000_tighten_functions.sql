-- Menos superficie en las funciones: sin sesión no se ejecutan las que la requieren y todas
-- tienen `search_path` fijo.

revoke all on function public.add_return_message(uuid, text, text) from public, anon;
grant execute on function public.add_return_message(uuid, text, text) to authenticated;
revoke all on function public.create_simulated_payout(uuid) from public, anon;
grant execute on function public.create_simulated_payout(uuid) to authenticated;
revoke all on function public.seller_balance(uuid) from public, anon;
grant execute on function public.seller_balance(uuid) to authenticated;
-- función de disparador: nadie la llama directamente
revoke all on function public.businesses_protect_admin_fields() from public, anon, authenticated;

do $$
declare
  f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'private'
       and p.proname in ('shipment_events_append_only', 'shipment_rank', 'next_shipment_step',
                         'simulated_tracking', 'shipment_before_status_change', 'orders_domestic_only')
  loop
    execute format('alter function %s set search_path = public, pg_temp', f);
  end loop;
end $$;
