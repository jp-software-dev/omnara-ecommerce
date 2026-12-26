-- Comprueba que las columnas sensibles de `orders` no se leen con sesión de usuario.
-- Siempre se revierte. Falla con "FAIL:"; si todo va bien termina sin error.
begin;

do $$
declare
  v_vendor uuid;
  v_col text;
begin
  select id into v_vendor from public.profiles where role = 'vendor' limit 1;
  if v_vendor is null then
    raise notice 'SKIP: no seller to check with';
    return;
  end if;
  perform set_config('request.jwt.claims', json_build_object('sub', v_vendor, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  foreach v_col in array array['demo_token', 'stripe_payment_intent_id'] loop
    begin
      execute format('select %I from public.orders limit 1', v_col);
      raise exception 'FAIL: a signed-in user can read orders.%', v_col;
    exception when insufficient_privilege then null;
    end;
  end loop;

  perform id, order_number, status, total_cents, shipping_address_snapshot from public.orders limit 1;

  begin
    perform public.admin_order_payment_intent('00000000-0000-0000-0000-000000000000');
    raise exception 'FAIL: a seller read a payment id';
  exception when insufficient_privilege then null;
  end;
  reset role;
end $$;

rollback;
