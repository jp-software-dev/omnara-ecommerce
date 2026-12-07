-- Nexo · Fase 4 (parte 3): lectura pública del horario de envíos para estimar la entrega.
-- Solo agrega una función de lectura; no cambia datos ni políticas. Se puede ejecutar más de una vez.
--
-- El checkout también lo usan invitados, y las tablas del calendario solo las leen usuarios con
-- sesión. Esta función devuelve únicamente la configuración (horario, días laborales, festivos y
-- pasos del envío), que no es sensible.

create or replace function public.shipping_schedule()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'timezone', c.timezone,
    'business_start', to_char(c.business_start, 'HH24:MI'),
    'business_end', to_char(c.business_end, 'HH24:MI'),
    'working_days', to_jsonb(c.working_days),
    'holidays', coalesce((select jsonb_agg(to_char(h.day, 'YYYY-MM-DD') order by h.day) from public.mx_holidays h), '[]'::jsonb),
    'steps', coalesce((
      select jsonb_agg(jsonb_build_object(
        'status', r.status, 'from_status', r.from_status,
        'offset_minutes', r.offset_minutes, 'business_hours_only', r.business_hours_only))
        from public.shipment_step_rules r), '[]'::jsonb)
  )
  from public.shipping_calendar c
  where c.id = 1;
$$;

revoke all on function public.shipping_schedule() from public;
grant execute on function public.shipping_schedule() to anon, authenticated;
