-- Nexo · Alta de vendedor (parte 11): ciudad/estado en la solicitud y aprobación que los copia.
-- Aditiva e idempotente. Agrega city/state a seller_applications y reemplaza
-- approve_seller_application conservando todo lo que ya hacía (solo admin, slug válido,
-- solicitud pendiente, el dueño no es admin ni tiene negocio, cambia el rol a vendedor y
-- marca la solicitud como aprobada); ahora la tienda creada nace con el tipo de vendedor,
-- la ciudad y el estado que escribió la persona al solicitar.

alter table public.seller_applications
  add column if not exists city text,
  add column if not exists state text;

alter table public.seller_applications
  drop constraint if exists seller_applications_city_check,
  drop constraint if exists seller_applications_state_check,
  add constraint seller_applications_city_check check (city is null or char_length(city) <= 60),
  add constraint seller_applications_state_check check (state is null or char_length(state) <= 60);

create or replace function public.approve_seller_application(p_id uuid, p_slug text)
returns uuid
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  app seller_applications%rowtype;
  owner_role text;
  new_business uuid;
begin
  if not private.is_admin() then
    raise exception 'Only admins can approve applications';
  end if;
  if p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or char_length(p_slug) not between 2 and 60 then
    raise exception 'Invalid slug';
  end if;

  select * into app from seller_applications where id = p_id and status = 'pending' for update;
  if not found then
    raise exception 'Application not found or already reviewed';
  end if;

  select role into owner_role from profiles where id = app.user_id;
  if owner_role = 'admin' then
    raise exception 'An admin cannot own a business';
  end if;
  if exists (select 1 from businesses where owner_id = app.user_id) then
    raise exception 'This user already has a business';
  end if;

  update profiles set role = 'vendor' where id = app.user_id;

  insert into businesses (owner_id, slug, name, description, seller_type, city, state)
  values (app.user_id, p_slug, app.business_name, app.description, app.seller_type,
          nullif(btrim(app.city), ''), nullif(btrim(app.state), ''))
  returning id into new_business;

  update seller_applications
     set status = 'approved', reviewed_by = auth.uid(), reviewed_at = now()
   where id = p_id;

  return new_business;
end;
$function$;
