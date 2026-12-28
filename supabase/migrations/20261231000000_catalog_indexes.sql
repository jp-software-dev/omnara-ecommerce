-- Índices para las consultas más repetidas del catálogo y del historial de pedidos.
create index if not exists products_active_recent_idx
  on public.products (created_at desc) where status = 'active';
create index if not exists products_active_category_recent_idx
  on public.products (category_id, created_at desc) where status = 'active';
create index if not exists orders_user_recent_idx
  on public.orders (user_id, created_at desc);
