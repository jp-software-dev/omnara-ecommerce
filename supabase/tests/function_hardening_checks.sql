-- Comprueba permisos y search_path de las funciones. Solo lectura; falla con "FAIL:".
do $$
declare
  v_bad text;
begin
  select string_agg(f, ', ') into v_bad
    from unnest(array['public.add_return_message(uuid,text,text)', 'public.create_simulated_payout(uuid)',
                      'public.seller_balance(uuid)', 'public.businesses_protect_admin_fields()']) f
   where has_function_privilege('anon', f, 'execute');
  if v_bad is not null then raise exception 'FAIL: anonymous visitors can execute %', v_bad; end if;

  select string_agg(p.proname, ', ') into v_bad
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'private' and p.proconfig is null;
  if v_bad is not null then raise exception 'FAIL: functions without a fixed search_path: %', v_bad; end if;
end $$;
