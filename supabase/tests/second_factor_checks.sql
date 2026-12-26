-- Comprueba la exigencia del segundo factor. Siempre se revierte; falla con "FAIL:".
begin;

do $$
declare
  v_admin uuid;
begin
  select id into v_admin from public.profiles where role = 'admin' limit 1;
  perform set_config('request.jwt.claims', json_build_object('sub', v_admin, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  perform set_config('request.jwt.claim.sub', v_admin::text, true);
  delete from auth.mfa_factors where user_id = v_admin;
  if not private.is_admin() then raise exception 'FAIL: an admin without a factor lost access'; end if;

  insert into auth.mfa_factors (id, user_id, factor_type, status, created_at, updated_at, secret)
  values (gen_random_uuid(), v_admin, 'totp', 'verified', now(), now(), 'prueba');
  if private.is_admin() or private.is_admin_or_vendor() then
    raise exception 'FAIL: aal1 kept admin rights with a verified factor';
  end if;

  perform set_config('request.jwt.claims', json_build_object('sub', v_admin, 'role', 'authenticated', 'aal', 'aal2')::text, true);
  if not private.is_admin() then raise exception 'FAIL: aal2 was refused'; end if;
end $$;

rollback;
