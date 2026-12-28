# OMNARA

### Modelo de datos · Versión 1.2

| Responsable elaboración | Responsable aprobación | Fecha | Versión |
| --- | --- | --- | --- |
| Juan Pablo Mercado | NA (No aplica) | 27/12/2026 | 1.2 |

Base: Supabase (Postgres 17), esquema `public` (helpers en `private`). Se rige por las migraciones de `supabase/migrations` (ver [OM-DSP-01](OM-DSP-01-Despliegue-y-Operacion.md)); los tipos de TypeScript se generan en `src/lib/supabase/types.ts`. Hay **40 tablas** y **2 vistas** en `public`, más la tabla `private.rate_limits`.

## 1. Convenciones

- **Dinero:** enteros en centavos (`*_cents`, `*_mxn_cents`). `promo_codes.discount_value` y `business_coupons.discount_value` son 0–100 si es porcentaje y centavos MXN si es monto fijo.
- **Texto bilingüe:** JSONB `{ "es": "...", "en": "..." }` (`name`, `description*`).
- **Moneda del pedido:** `orders.currency` (`MXN`/`USD`); la tasa vive en `app_settings`.
- **Escritura sensible:** sin políticas de INSERT/UPDATE; se hace con funciones `SECURITY DEFINER` con `search_path` fijo.
- **Borrado:** moderación y pausa son banderas (`is_hidden`, `is_active`), no borrados.

## 2. Diagrama entidad–relación (núcleo)

```mermaid
erDiagram
  profiles ||--o| businesses : "owner_id (1 negocio por dueño)"
  businesses ||--o{ products : "vendor_id"
  categories ||--o{ products : ""
  products ||--o{ product_variants : ""
  products ||--o{ product_images : ""
  products ||--o{ reviews : ""
  products ||--o{ product_questions : ""
  profiles ||--o{ orders : "user_id (nulo = invitado)"
  orders ||--o{ order_items : ""
  orders ||--o{ shipments : "uno por tienda"
  shipments ||--o{ order_items : "shipment_id"
  shipments ||--o{ shipment_events : "solo agregar"
  order_items ||--o| return_requests : "uno por artículo"
  return_requests ||--o{ return_messages : ""
  businesses ||--o{ business_coupons : ""
  businesses ||--o{ business_follows : ""
  profiles ||--o| carts : "uno por usuario"
  carts ||--o{ cart_items : ""
  product_variants ||--o{ cart_items : ""
  product_variants ||--o{ order_items : ""
  businesses ||--o{ seller_payouts : ""
```

## 3. Tablas

### 3.1 Cuentas y direcciones
| Tabla | Propósito | Columnas clave |
| --- | --- | --- |
| `profiles` | Perfil 1:1 con `auth.users` (lo crea el disparador `handle_new_user`) | `id`, `full_name`, `phone`, `role` (`admin`/`vendor`/`customer`), `preferred_locale`, `preferred_currency` |
| `addresses` | Libreta del comprador | `user_id`, `label`, `recipient_name`, `line1/2`, `city`, `state`, `postal_code`, `country` (solo México), `is_default` (una por usuario y tipo; máx. 10) |
| `data_requests` | Solicitudes de eliminación de cuenta | `user_id`, `kind`, `status`, `admin_note`, `resolved_by`, `resolved_at` |
| `notifications`, `notification_preferences` | Avisos dentro del sitio y sus interruptores | `notifications`: `user_id`, `kind`, `title`, `body`, `link`, `read_at`; `notification_preferences`: `shipment_updates`, `sales` |

### 3.2 Catálogo y tiendas
| Tabla | Propósito | Columnas clave |
| --- | --- | --- |
| `categories` | Categorías (`parent_id`) | `slug`, `name`, `description`, `position` |
| `businesses` | Tienda | `owner_id` (único), `slug` (único), `name`, `description`, `logo_url`, `banner_url`, `is_active`; **Nexo:** `tagline`, `seller_type` (`professional`/`individual`), `verified_at`, `city`, `state`, `is_official`, `shipping_cost_mxn_cents` (nulo = tarifa general), `shipping_prep_days_min/max`, `return_window_days` (0–90, 30 por defecto), `return_shipping_paid_by` (`buyer`/`seller`), `website_url` (http/https, hasta 300 caracteres) |
| `products` | Producto | `vendor_id`, `category_id`, `slug`, `name`, `description_short/long`, `base_price_mxn_cents`, `status` (`draft`/`active`/`archived`), `is_featured`, `attributes` (JSONB por categoría, incluye `modelo`); **Nexo:** `item_condition` (`new`/`used`), `condition_note`, `compare_at_price_mxn_cents` (debe ser mayor que el precio) |
| `product_variants` | SKU | `product_id`, `sku` (único), `size`, `color`, `price_override_mxn_cents`, `stock_quantity`, `low_stock_threshold` (5) |
| `product_images` | Imágenes | `product_id`, `variant_id`, `url`, `alt_text`, `position` |
| `inventory_movements` | Auditoría de stock | `variant_id`, `warehouse_id`, `quantity_change`, `reason` (`restock`/`sale`/`adjustment`/`return`), `created_by` |
| `warehouses` | Almacenes | `name`, `address`, `is_default` |
| `wishlists` | Favoritos | `user_id`, `product_id` |
| `business_follows` | Tiendas seguidas | `user_id`, `business_id` (PK compuesta) |

### 3.3 Carrito, cupones y configuración
| Tabla | Propósito | Columnas clave |
| --- | --- | --- |
| `carts`, `cart_items` | **Carrito guardado**; un índice único parcial (`carts_one_per_user`) garantiza un carrito por usuario | `carts.user_id`; `cart_items.cart_id`, `variant_id`, `quantity` |
| `promo_codes` | Cupones **de la plataforma** | `code`, `discount_type`, `discount_value`, `min_order_cents`, `expires_at`, `usage_limit`, `times_used`, `is_active` |
| `business_coupons` | Cupones **de una tienda** | `business_id`, `code` (`^[A-Z0-9_-]{3,30}$`, único global), `discount_type`, `discount_value` (≤ 100 si es porcentaje), `min_order_cents`, `expires_at`, `usage_limit`, `times_used`, `is_active` |
| `app_settings` | Configuración (fila única `id = 1`) | `usd_exchange_rate`, `free_shipping_threshold_mxn_cents` (150000), `commission_bps` (300, 0–5000), `demo_payments_enabled` |

### 3.4 Pedidos y envíos
| Tabla | Propósito | Columnas clave |
| --- | --- | --- |
| `orders` | Pedido | `order_number` (único), `user_id` (nulo = invitado), `customer_email`, `status` (`pending`/`paid`/`fulfilled`/`completado`/`cancelled`/`refunded`), `currency`, `subtotal_cents`, `shipping_cents`, `discount_cents`, `promo_code`, `total_cents`, `shipping_address_snapshot`, `payment_method` (`stripe`/`demo`), `stripe_payment_intent_id`, `demo_token`, `store_coupon_id` (cupón de tienda usado) |
| `checkout_quotes` | Cotización del pago con Stripe, calculada en la base; se borra a los 7 días | `id`, `quote` (JSONB), `created_at` |
| `stripe_events` | Eventos de Stripe ya procesados | `id` del evento, `type`, `payment_intent_id`, `received_at` |
| `order_items` | Línea con *snapshot* histórico | `order_id`, `variant_id`, `vendor_id`, `shipment_id`, `product_name_snapshot`, `variant_attrs_snapshot`, `unit_price_cents`, `quantity`, `shipped_at`, `delivered_at`, `completed_at`, `tracking_number`, `payout_id` |
| `shipments` | Un envío por (pedido, tienda); `vendor_id` nulo = productos de la plataforma | `status`, `carrier`, `tracking_number`, `ship_by`, `estimated_delivery_at`, `shipped_at`, `delivered_at`, `completed_at`, `on_hold`, `hold_reason`, `hold_until`, `delay_minutes`; **Nexo:** `subtotal_cents`, `shipping_cents`, `discount_cents`, `total_cents` (la suma de los `total_cents` = `orders.total_cents`) |
| `shipment_events` | Historial **solo de agregar** (un disparador impide UPDATE y DELETE) | `shipment_id`, `status`, `occurred_at` (hora en que debía ocurrir), `source`, `actor_id`, `note` |
| `shipment_incidents` | Retrasos, intentos fallidos, daños | `shipment_id`, `kind`, `delay_hours`, `note`, `created_by` |
| `shipment_reminders` | Recordatorios de confirmar entrega | `shipment_id`, `kind`, `created_at` |
| `shipment_ratings` | Calificación del envío (1–5, una vez) | `shipment_id`, `user_id`, `rating`, `comment` |
| `shipping_calendar`, `mx_holidays`, `shipment_step_rules` | Zona horaria y horario, festivos 2026–2028 y tiempo de cada paso | `timezone`, `business_start/end`, `working_days`; `status`, `from_status`, `offset_minutes`, `business_hours_only` |

### 3.5 Posventa y moderación
| Tabla | Propósito | Columnas clave |
| --- | --- | --- |
| `reviews` | Reseñas | `product_id`, `user_id`, `rating`, `title`, `comment`, `is_verified_purchase` (la fija un disparador), `is_hidden` |
| `product_questions` | Preguntas y respuestas públicas | `question`, `answer`, `answered_by`, `is_hidden` |
| `return_requests` | Devolución por artículo (`order_item_id` único) | `reason`, `details`, `status` (`requested`/`approved`/`rejected`/`escalated`/`closed`/`refunded`), `refund_amount_cents`, `stripe_refund_id`, `restocked_at` |
| `return_messages` | Hilo de la devolución | `author_role` (`buyer`/`vendor`/`admin`), `body`, `attachment_path` |
| `contact_messages` | Buzón de contacto | `name`, `email`, `subject`, `message`, `status` |

### 3.6 Vendedores, dinero y operación
| Tabla | Propósito | Columnas clave |
| --- | --- | --- |
| `seller_applications` | Solicitudes para vender | `seller_type`, `legal_name`, `tax_id`, `representative_name`, `fiscal_address`, `bank_holder`, `bank_account_last4` (solo 4 dígitos), `requested_slug`, `city`, `state`, `document_path`, `accepted_terms_at`, `status`, `rejection_reason` |
| `seller_payouts` | Liquidaciones simuladas | `vendor_id`, `reference`, `gross_mxn_cents`, `commission_bps`, `commission_mxn_cents`, `net_mxn_cents`, `items_count`, `status`, `adjustments_cents`, `held_reason`, `created_by` |
| `email_outbox` | Cola de correos | `to_email`, `locale`, `template`, `payload`, `status` (`pending`/`sent`/`failed`), `attempts` (máx. 5), `next_attempt_at`, `last_error` |
| `admin_audit_log` | Bitácora (solo agregar) | `actor_id`, `table_name`, `record_id`, `action`, `changes` |
| `private.rate_limits` | Contadores del límite de peticiones; se borran al día | `bucket`, `client` (hash de la IP), `window_start`, `hits` |

### 3.7 Vistas
| Vista | Qué devuelve |
| --- | --- |
| `business_ratings` | Promedio y número de reseñas visibles por tienda (`security_invoker`) |
| `product_ratings` | Lo mismo por producto |

## 4. Funciones

Todas `SECURITY DEFINER` con `search_path` fijo salvo `save_my_cart` (*security invoker*). Las que cambian datos comprueban `auth.uid()` y el rol.

| Área | Funciones |
| --- | --- |
| Helpers de RLS (`private`) | `is_admin`, `is_vendor`, `is_admin_or_vendor`, `is_order_item_vendor`, `order_owner_matches`, `user_purchased`, `has_purchased`, `is_return_participant`, `second_factor_ok` (lo exigen los tres primeros) |
| Carrito y cupones | `save_my_cart`, `validate_promo_code`, `validate_coupon` (global primero, luego de tienda) |
| Compra | `server_place_demo_order`, `server_create_checkout_quote` (solo `service_role`), `place_demo_order`, `create_checkout_quote`, `place_stripe_order`, `place_stripe_checkout`, `admin_order_payment_intent`, `get_demo_order`, `best_selling_product_ids`, `shipping_schedule` |
| Envíos | `advance_order_shipments`, `vendor_mark_preparing`, `vendor_ship_items`, `confirm_delivery`, `cancel_shipment`, `rate_shipment`, `order_tracking`, `shipment_timeline`, `admin_set_hold`, `admin_force_next_step`, `admin_add_incident`; internas `private.advance_shipment`, `private.record_shipment_event`, `private.next_business_time`, `private.shipment_step_due` |
| Devoluciones | `request_return`, `decide_return`, `escalate_return`, `admin_resolve_return`, `mark_return_refunded`, `restock_returned_item`, `add_return_message` |
| Vendedores | `approve_seller_application`, `reject_seller_application`, `seller_balance`, `seller_sales_by_day`, `create_simulated_payout` |
| Moderación y contacto | `moderate_review`, `ask_question`, `answer_question`, `moderate_question`, `submit_contact_message` |
| Cuenta y avisos | `request_account_deletion`, `resolve_data_request`, `my_notifications`, `my_unread_notification_count`, `mark_notifications_read`, `business_followers_count`, `admin_list_users` |
| Informes y correo | `fulfillment_analytics`, `order_ticket`, `order_ticket_for_email` (solo `service_role`), `email_scheduler_status`, `retry_failed_emails` |

**Disparadores relevantes:** `handle_new_user` (perfil), marca de compra verificada en `reviews`, `businesses_protect_admin_fields` (solo un administrador cambia `verified_at`, `is_official` y campos reservados), asignación de cada `order_item` a su `shipment`, `private.orders_domestic_only` (solo México), `email_*` (encolan correos y atrapan sus errores), `audit_*` (bitácora, solo acciones de administradores), `private.trg_notify_shipment_event` (avisos dentro del sitio), `protect_profile_role` (solo un administrador cambia roles), `products_protect_featured` (solo un administrador destaca productos), `wishlist_price_drop` y `wishlist_restock` (avisos de favoritos, `notifications.kind = 'wishlist'`).

## 5. Seguridad a nivel de fila

RLS está habilitado en todas las tablas de `public`. `checkout_quotes` y `shipment_reminders` no tienen políticas a propósito: solo las usan funciones y el rol de servicio. `stripe_events` solo la lee un administrador. En `orders` el permiso de lectura es por columna y excluye `demo_token` y `stripe_payment_intent_id`: una columna nueva necesita su propio `grant select`. Con segundo factor activado, las reglas de administrador y vendedor exigen haberlo usado en la sesión.

| Tabla | Regla efectiva |
| --- | --- |
| `profiles` | Propio o administrador |
| `addresses`, `wishlists`, `carts`, `cart_items`, `business_follows` | Solo su dueño (el administrador también en direcciones) |
| `categories`, `app_settings` | Lectura pública; escritura administrador |
| `businesses` | Lectura pública; alta y baja administrador; edición dueño o administrador (campos reservados protegidos por disparador) |
| `products`, `product_variants`, `product_images` | Público si el producto está `active`; dueño o administrador ven y editan lo suyo |
| `business_coupons` | Dueño de la tienda (los suyos) y administrador (todos); nadie más lee la tabla |
| `promo_codes` | Solo administrador (se validan con `validate_promo_code`) |
| `orders` | Comprador, administrador, o vendedor con algún ítem; UPDATE solo administrador |
| `order_items`, `shipments`, `shipment_events` | Comprador, vendedor del ítem o envío, administrador; sin escritura directa |
| `reviews` | Público salvo ocultas; INSERT solo compradores del producto |
| `return_requests`, `return_messages` | Comprador, vendedor del artículo o administrador; sin escritura directa |
| `product_questions` | Público salvo ocultas; sin escritura directa |
| `seller_applications` | Propio o administrador; INSERT solo clientes, para sí y pendientes |
| `seller_payouts` | Vendedor (las suyas) y administrador |
| `notifications`, `notification_preferences` | Solo su dueño; las notificaciones no tienen escritura directa |
| `email_outbox`, `admin_audit_log`, `contact_messages`, `data_requests` | Administrador (y el titular en `data_requests`); sin escritura directa |

`products.vendor_id` referencia `businesses.owner_id`: un vendedor sin negocio no puede crear productos y un negocio con productos no se puede borrar.

## 6. Almacenamiento

| Bucket | Acceso | Notas |
| --- | --- | --- |
| `product-images` | Lectura pública | 5 MB, tipos limitados; cada vendedor escribe solo en su carpeta |
| `seller-documents` | Privado; solo administradores leen | Identificaciones de solicitantes (enlace temporal) |
| `return-attachments` | Privado; participantes de la devolución | JPG/PNG/WebP hasta 3 MB, mostrados con URL firmada |

## 7. Datos de ejemplo

`supabase/seed/sample_orders.sql` crea 7 pedidos de invitado, uno por estado, con las funciones reales. `supabase/seed/nexo_sample_catalog.sql` rellena lemas, ciudades y estados, **marca tiendas como verificadas con datos de ejemplo** y ajusta un producto como de segunda mano; se corre a mano y solo en una base de demostración. Cada producto activo tiene un código `modelo` interno (`OMN-…`), no de fabricante.

## Índices del catálogo

La migración `20261231000000_catalog_indexes.sql` (aplicada el 27/12/2026) agrega:

| Índice | Tabla | Para |
| --- | --- | --- |
| `products_active_recent_idx` | `products (created_at desc)`, solo activos | Novedades y catálogo completo |
| `products_active_category_recent_idx` | `products (category_id, created_at desc)`, solo activos | Páginas de categoría y relacionados |
| `orders_user_recent_idx` | `orders (user_id, created_at desc)` | Historial de pedidos |
