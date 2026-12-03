-- Nexo · Fase 3: alta de vendedor, liquidaciones y disputas

-- 1. Solicitudes de vendedor: datos del perfil profesional o particular
-- De la cuenta bancaria solo se guardan los últimos 4 dígitos.
alter table public.seller_applications
  add column if not exists seller_type text not null default 'professional',
  add column if not exists country text not null default 'MX',
  add column if not exists legal_name text,
  add column if not exists tax_id text,
  add column if not exists representative_name text,
  add column if not exists fiscal_address text,
  add column if not exists bank_holder text,
  add column if not exists bank_account_last4 text,
  add column if not exists requested_slug text,
  add column if not exists accepted_terms_at timestamptz,
  add column if not exists submitted_at timestamptz default now();

alter table public.seller_applications
  drop constraint if exists seller_applications_seller_type_check,
  drop constraint if exists seller_applications_last4_check,
  add constraint seller_applications_seller_type_check
    check (seller_type in ('professional', 'individual')),
  add constraint seller_applications_last4_check
    check (bank_account_last4 is null or bank_account_last4 ~ '^[0-9]{4}$');

-- 2. Liquidaciones: estado y ajustes. Las que ya existen se marcan como pagadas.
alter table public.seller_payouts
  add column if not exists status text not null default 'paid',
  add column if not exists adjustments_cents integer not null default 0,
  add column if not exists held_reason text;

alter table public.seller_payouts
  drop constraint if exists seller_payouts_status_check,
  add constraint seller_payouts_status_check
    check (status in ('scheduled', 'held', 'paid'));

-- 3. Devoluciones: prioridad y fecha límite de respuesta
alter table public.return_requests
  add column if not exists priority text not null default 'medium',
  add column if not exists response_due_at timestamptz;

alter table public.return_requests
  drop constraint if exists return_requests_priority_check,
  add constraint return_requests_priority_check
    check (priority in ('high', 'medium', 'low'));
