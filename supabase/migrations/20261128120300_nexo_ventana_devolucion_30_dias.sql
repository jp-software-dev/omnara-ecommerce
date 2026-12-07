-- Nexo · Ventana de devolución de 30 días
-- Ya aplicada en la base; este archivo la deja en el repositorio. Es idempotente.

alter table public.businesses alter column return_window_days set default 30;
update public.businesses set return_window_days = 30;
