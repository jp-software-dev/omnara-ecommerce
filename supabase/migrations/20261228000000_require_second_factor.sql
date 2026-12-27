-- Quien activó el segundo factor debe haberlo usado en la sesión (aal2) para ejercer
-- permisos de administrador o vendedor, también contra la API. Sin factor activado no cambia nada.

create or replace function private.second_factor_ok()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt()) ->> 'aal', '') = 'aal2'
      or not exists (
        select 1 from auth.mfa_factors where user_id = (select auth.uid()) and status = 'verified'
      );
$$;
revoke all on function private.second_factor_ok() from public;
grant execute on function private.second_factor_ok() to anon, authenticated;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
     and private.second_factor_ok();
$$;

create or replace function private.is_vendor()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'vendor')
     and private.second_factor_ok();
$$;

create or replace function private.is_admin_or_vendor()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('admin','vendor'))
     and private.second_factor_ok();
$$;
