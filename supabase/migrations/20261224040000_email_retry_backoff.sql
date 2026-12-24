-- La cola de correos reserva cada fila antes de enviarla y espera cada vez más entre reintentos.

alter table public.email_outbox add column if not exists next_attempt_at timestamptz not null default now();

create or replace function public.retry_failed_emails(p_id uuid default null)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int;
begin
  if not private.is_admin() then
    raise exception 'Only an administrator can retry emails';
  end if;
  update public.email_outbox
     set status = 'pending', attempts = 0, last_error = null, next_attempt_at = now()
   where status = 'failed' and (p_id is null or id = p_id);
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;
