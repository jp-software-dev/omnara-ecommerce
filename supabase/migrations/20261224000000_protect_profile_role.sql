-- Solo un administrador puede cambiar el rol de un perfil.
--
-- La política `profiles_update_own_or_admin` deja que cada persona edite su fila, y eso incluía
-- la columna `role`: cualquiera podía convertirse en administrador. RLS no distingue columnas y
-- quitar el permiso de columna también se lo quitaría al panel de administración (usa el mismo
-- rol `authenticated`), así que la regla va en un disparador.
--
-- Sin sesión de usuario (`auth.uid()` nulo: editor SQL, rol de servicio) el cambio se permite;
-- así se crea el primer administrador. Las visitas anónimas no alcanzan ninguna fila por RLS.

create or replace function private.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not private.is_admin() then
    raise exception 'Only an administrator can change a role' using errcode = '42501';
  end if;
  return new;
end;
$$;

revoke all on function private.protect_profile_role() from public, anon, authenticated;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role before update on public.profiles
  for each row execute function private.protect_profile_role();
