# Documentación técnica — Omnara E-Commerce

> Análisis del estado actual del repositorio `jp-software-dev/omnara-ecommerce`. Generado a partir del código fuente y del esquema en vivo de Supabase, no de suposiciones.
>
> **Revisado el 07/12/2026.** El conjunto `OM-*` ([índice](README.md)) resume y ordena esta información; este archivo sigue siendo la referencia larga. Correcciones de esta revisión: el carrito ya se guarda en la base (§11), los mensajes de `messages/*.json` cubren nueve secciones (§5), hay cinco rutas HTTP (§3 y §10), se añadieron las tablas y columnas de Nexo (§6 y §18) y se actualizaron las cifras de pruebas (§16).

## 1. Resumen del proyecto

Omnara es un **marketplace multi-vendedor** (proyecto escolar IUEM) construido con Next.js 16 (App Router) y Supabase. Varios negocios independientes venden bajo un mismo catálogo, carrito y checkout. Modela un catálogo real — ropa, calzado, electrónica, accesorios y hogar —, cada categoría con sus propios atributos específicos, detrás de un panel admin/vendedor basado en roles y un checkout de Stripe arquitectónicamente bloqueado para nunca procesar un cargo real.

**Modelo marketplace:** la tabla `businesses` (un negocio por dueño) representa a cada vendedor; `products.vendor_id` y `order_items.vendor_id` ligan productos y ventas al vendedor. Un carrito multi-negocio genera **un solo pedido** y el dinero no se reparte (no hay Stripe Connect).

## 2. Stack tecnológico

| Capa | Tecnología | Versión |
|---|---|---|
| Framework | Next.js (App Router) | 16.5.3 |
| UI | React | 19.2.8 |
| Lenguaje | TypeScript | ^5 |
| Estilos | Tailwind CSS | v4 (`@tailwindcss/postcss`) |
| Componentes | shadcn/ui sobre Base UI (`@base-ui/react`) | ^1.7.0 |
| Backend / BD | Supabase (Postgres, Auth, Storage, RLS) | `@supabase/ssr` ^0.12.4, `@supabase/supabase-js` ^2.112.1 |
| Pagos | Stripe (modo prueba) | ^22.4.0 |
| Estado cliente | Zustand | ^5.0.14 |
| Datos/cache cliente | TanStack Query | ^5.101.4 |
| i18n | next-intl | ^4.13.5 |
| Validación | Zod | ^4.4.3 |
| Notificaciones UI | sonner (toasts) | ^2.0.7 |
| Temas | next-themes | ^0.4.6 |
| Hosting | Vercel (build con Turbopack) + Supabase | — |

**Nota Next.js 16:** este proyecto usa convenciones nuevas de Next 16 que rompen con versiones anteriores — el middleware ya no es `middleware.ts` con `export function middleware`, sino `src/proxy.ts` con `export async function proxy(request)`. `AGENTS.md` en la raíz lo advierte explícitamente ("This is NOT the Next.js you know") y remite a `node_modules/next/dist/docs/` antes de escribir código nuevo, porque las APIs pueden diferir de lo que un asistente conoce por entrenamiento.

## 3. Arquitectura general

- **App Router** con un segmento dinámico `[locale]` en la raíz de casi todas las rutas (`/es/...`, `/en/...`), vía `next-intl` con `localePrefix: "always"` (`src/i18n/routing.ts`).
- **Route groups** para separar layouts sin afectar la URL:
  - `(shop)` — tienda pública (home, categoría, producto, carrito, checkout, buscar, ayuda, contacto, términos, privacidad).
  - `(account)` — área de cliente autenticado (`/cuenta`, `/cuenta/pedidos`).
  - `(admin)` — panel admin/vendedor (`/admin/*`).
  - `login`, `signup`, `recuperar`, `restablecer` viven directamente bajo `[locale]/` (fuera de los grupos anteriores), con su propio layout minimalista.
- **Server Components por defecto**; los componentes interactivos (formularios, selects optimistas, carrito) están marcados `"use client"`.
- **Server Actions** (`"use server"`) para todas las mutaciones — no hay una capa de API REST propia aparte del webhook de Stripe.
- **Cinco rutas HTTP** en `src/app/api/`: el webhook de Stripe, `cron/send-emails`, `account/export`, `orders/[id]/ticket` y `reports/fulfillment` (ver [OM-API-01](OM-API-01-Especificacion-de-la-API.md)).

## 4. Estructura de carpetas relevante

```
src/
  app/
    [locale]/
      (shop)/          -> tienda pública
      (account)/        -> cuenta del cliente
      (admin)/           -> panel admin/vendedor
      login, signup, recuperar, restablecer
    api/webhooks/stripe/  -> webhook de Stripe
  components/
    ui/                -> primitivos shadcn/ui (button, select, table, accordion, dialog, card, field, badge...)
    shop/                -> componentes de tienda (header, footer, carrito, checkout, reseñas, etc.)
    auth/                -> formularios de login/signup/recuperación
    admin/               -> componentes exclusivos del panel admin (p. ej. gráfica de barras)
  lib/
    supabase/            -> clients (browser/server/service-role), queries, admin-queries, tipos generados, auth-helpers, middleware
    stripe.ts, shipping.ts, format.ts, category-attributes.ts, size-charts.ts, color-swatches.ts, utils.ts
  stores/                -> Zustand: cart-store.ts, compare-store.ts, currency-store.ts, wishlist-store.ts
  i18n/                  -> routing.ts, navigation.ts, request.ts
  messages/              -> es.json, en.json (nueve secciones; el resto de textos sigue inline por locale)
  proxy.ts               -> middleware de Next 16 (sesión de Supabase + i18n)
```

## 5. Internacionalización

- `next-intl` con dos locales: `es` (default) y `en`, prefijo de URL siempre presente (`/es/...`, `/en/...`).
- `messages/*.json` cubre hoy nueve secciones (`common`, `home`, `adminBusiness`, `landing`, `storeCard`, `storeProducts`, `storePage`, `adminHome`, `venderPage`) y una prueba exige que `es.json` y `en.json` tengan las mismas claves. **El resto de la interfaz todavía usa un objeto `t` local** con el patrón `locale === "en" ? "..." : "..."`; migrarlo a los archivos de mensajes es trabajo pendiente.
- Las pantallas de auth (`login-form.tsx`, `signup-form.tsx`, `forgot-password-form.tsx`, `reset-password-form.tsx`) leen el idioma con `useLocale()` y usan el mismo objeto `t` en línea que el resto de la interfaz.
- `pickLocale(jsonValue, locale)` (`src/lib/format.ts`) extrae el string correcto de un campo JSONB bilingüe (`{es, en}`) usado en `products.name`, `categories.name`, etc., con fallback a `es`.

## 6. Modelo de datos (Supabase / Postgres)

Proyecto Supabase: `omnara-ecommerce` (`jqgfsbtevkofhwlaxutt`, región `us-west-2`, Postgres 17).

### Tablas (`public`)

| Tabla | Propósito | Columnas clave |
|---|---|---|
| `profiles` | Perfil 1:1 con `auth.users` | `id` (FK a `auth.users`), `full_name`, `phone`, `role` (`admin`/`vendor`/`customer`, default `customer`), `preferred_locale`, `preferred_currency` |
| `addresses` | Libreta de direcciones del comprador (se usa en `/cuenta/direcciones` y en el checkout) | `user_id`, `label`, `recipient_name`, `phone`, `line1/2`, `city`, `state`, `postal_code`, `country` (`MX`/`US`), `type`, `is_default` (una sola por usuario y tipo; máximo 10 por usuario) |
| `categories` | Árbol de categorías (`parent_id` autorreferencial) | `slug`, `name`/`description` (jsonb bilingüe), `position` |
| `warehouses` | Almacenes (1 seed activo) | `name`, `address`, `is_default` |
| `businesses` | Negocio de cada vendedor | `owner_id` (FK a `profiles`, **unique**: un negocio por dueño), `slug` (unique), `name`, `description`, `logo_url`, `banner_url`, `is_active`, `created_at`, `updated_at` |
| `products` | Catálogo | `vendor_id`, `category_id`, `slug`, `name`/`description_short`/`description_long` (jsonb bilingüe), `base_price_mxn_cents`, `status` (`draft`/`active`/`archived`), `is_featured`, `attributes` (jsonb, **específico por categoría**, ver §6.1) |
| `product_variants` | SKU real (talla/color/precio/stock) | `product_id`, `sku` (unique), `size`, `color`, `price_override_mxn_cents`, `stock_quantity`, `low_stock_threshold` (default 5) |
| `product_images` | Imágenes por producto o por variante | `product_id`, `variant_id` (nullable), `url`, `alt_text`, `position` |
| `inventory_movements` | Auditoría de movimientos de stock | `variant_id`, `warehouse_id`, `quantity_change`, `reason` (`restock`/`sale`/`adjustment`/`return`), `created_by` |
| `carts` / `cart_items` | Carrito guardado en BD para quien tiene sesión (uno por usuario; se escribe con `save_my_cart`, ver §11) | `carts.user_id`/`session_id`/`currency`; `cart_items.cart_id`, `variant_id`, `quantity` |
| `orders` | Pedido | `order_number` (unique), `user_id` (nullable -> invitado), `status` (`pending`/`paid`/`fulfilled`/`cancelled`/`refunded`), `currency`, `subtotal_cents`, `shipping_cents`, `discount_cents`, `promo_code`, `total_cents`, `shipping_address_snapshot` (jsonb), `tracking_number`, `payment_method`, `stripe_payment_intent_id` (unique de facto por lookup); `customer_email` (correo del comprador, incluidos invitados) |
| `order_items` | Líneas de pedido, con snapshot histórico | `order_id`, `variant_id`, `vendor_id`, `product_name_snapshot`/`variant_attrs_snapshot` (jsonb), `unit_price_cents`, `quantity`; `shipped_at`, `tracking_number` (envío **por vendedor**) |
| `reviews` | Reseñas de producto | `product_id`, `user_id`, `rating` (1-5), `title`, `comment`, `is_verified_purchase` (**calculado por un trigger**), `is_hidden` (moderación) |
| `promo_codes` | Códigos de descuento | `code` (unique), `discount_type` (`percentage`/`fixed`), `discount_value`, `min_order_cents`, `expires_at`, `usage_limit`, `times_used`, `is_active` |
| `wishlists` | Favoritos | `user_id`, `product_id` |
| `app_settings` | Config global, fila única (`id = 1`) | `usd_exchange_rate` (default 18.0), `free_shipping_threshold_mxn_cents` (default 150000 = $1,500 MXN) |
| `contact_messages` | Buzón de contacto | `name`, `email`, `subject`, `message`, `status` (`new`/`read`) |
| `seller_applications` | Solicitudes para vender | `user_id`, `business_name`, `description`, `phone`, `document_path` (bucket privado `seller-documents`), `status` (`pending`/`approved`/`rejected`), `rejection_reason`, `reviewed_by` |
| `return_requests` | Devoluciones (una por artículo) | `order_item_id` (unique), `order_id`, `user_id`, `vendor_id`, `reason`, `details`, `status` (`requested`/`approved`/`rejected`/`escalated`/`closed`/`refunded`), `refund_amount_cents`, `currency`, `stripe_refund_id`, `restocked_at` (reposición al inventario) |
| `return_messages` | Hilo de cada devolución | `return_id`, `author_id`, `author_role` (`buyer`/`vendor`/`admin`), `body` |
| `product_questions` | Preguntas y respuestas públicas | `product_id`, `user_id`, `question`, `answer`, `answered_by`, `answered_at`, `is_hidden` |
| `email_outbox` | Cola de notificaciones por correo | `to_email`, `locale`, `template`, `payload`, `status` (`pending`/`sent`/`failed`), `attempts`, `last_error` |
| `admin_audit_log` | Bitácora de cambios de administradores (solo se agrega) | `actor_id`, `table_name`, `record_id`, `action`, `changes` (solo columnas que cambiaron) |
| `data_requests` | Solicitudes de eliminación de cuenta | `user_id`, `kind`, `status` (`pending`/`done`/`rejected`), `admin_note`, `resolved_by` |
| `business_ratings` (vista) | Calificación de cada negocio: promedio y número de reseñas visibles de sus productos (`security_invoker`) | `business_id`, `review_count`, `avg_rating` |

**Convención de dinero:** todos los montos se guardan como enteros en **centavos de MXN** (`*_cents`), nunca floats. `promo_codes.discount_value` es la única excepción con doble semántica: 0–100 para `percentage`, centavos MXN para `fixed` (convención documentada en el código, no forzada por un `check`).

**Convención bilingüe:** todo texto orientado al usuario que vive en BD (`name`, `description*`) se guarda como JSONB `{ "es": "...", "en": "..." }`, nunca como filas separadas por idioma.

### 6.1. Atributos por categoría (`src/lib/category-attributes.ts`)

`products.attributes` es JSONB de forma libre; el frontend define qué campos mostrar/editar según la categoría:

| Categoría | Campos |
|---|---|
| `ropa` | material, género (Hombre/Mujer/Unisex), temporada |
| `calzado` | material, género, tipo de suela |
| `electronica` | marca, modelo, año, garantía (meses) |
| `accesorios` | marca, material |
| `hogar` | marca, material, dimensiones |

Esto alimenta tanto el formulario admin de producto como la sección "Características" de la ficha de producto — un mismo origen de verdad, sin esquema rígido por tabla.

### 6.2. Funciones de Postgres (`public`/`private`)

Todas `SECURITY DEFINER`:

| Función | Uso |
|---|---|
| `private.is_admin()` | Helper de RLS — `true` si `auth.uid()` tiene `role = 'admin'` |
| `private.is_vendor()` | Helper de RLS |
| `private.is_admin_or_vendor()` | Helper de RLS (usado por `warehouses_read`) |
| `private.is_order_item_vendor(order_id)` | Helper de RLS — ¿el usuario actual vendió algún ítem de ese pedido? |
| `private.order_owner_matches(order_id)` | Helper de RLS |
| `handle_new_user()` | Trigger que crea la fila en `profiles` al registrarse en `auth.users` |
| `admin_list_users()` | Devuelve `id, email, full_name, role, created_at` uniendo `profiles` + `auth.users` (que no es accesible vía PostgREST); solo retorna filas si el llamante es admin. Permite listar usuarios con email **sin necesitar `SUPABASE_SERVICE_ROLE_KEY`** en runtime. `EXECUTE` revocado a `anon`, otorgado a `authenticated`. |

### 6.2b. Funciones añadidas (todas `SECURITY DEFINER`, con `search_path` fijo)

Las escrituras sensibles no tienen políticas de INSERT/UPDATE: pasan por funciones que verifican quién llama.

| Función | Uso |
|---|---|
| `vendor_ship_items(order, tracking)` | El vendedor marca sus artículos como enviados; el pedido pasa a enviado cuando no queda nada pendiente |
| `approve_seller_application(id, slug)` / `reject_seller_application(id, reason)` | Aprobar crea el negocio, promueve al usuario y cierra la solicitud en una transacción |
| `request_return`, `decide_return`, `escalate_return`, `admin_resolve_return`, `mark_return_refunded`, `add_return_message` | Flujo de devoluciones; el monto del reembolso se calcula en la base |
| `restock_returned_item(return)` | Repone al inventario el artículo de una devolución aprobada, una sola vez, y registra el movimiento `return` (vendedor del artículo o admin) |
| `ask_question`, `answer_question`, `moderate_question` | Preguntas y respuestas; límite de 5 preguntas por hora |
| `moderate_review(id, hidden)` | Ocultar o restaurar una reseña (solo admin) |
| `submit_contact_message(...)` | Única vía para escribir en `contact_messages`; valida y limita la frecuencia |
| `request_account_deletion()` / `resolve_data_request(...)` | Solicitudes de eliminación de cuenta |
| `private.user_purchased`, `private.has_purchased` | Comprueban compras reales (política de reseñas y trigger de la marca verificada) |
| Disparadores `email_*` | Encolan correos; cada uno atrapa sus errores para no bloquear la operación que los origina |
| Disparadores `audit_*` | Escriben en la bitácora; solo registran acciones de administradores |


### 6.3. Row Level Security (RLS) — política completa

RLS está **habilitado en todas las tablas** de `public`. No hay ninguna tabla de negocio sin RLS.

| Tabla | Regla efectiva |
|---|---|
| `profiles` | SELECT/UPDATE: propio registro o admin. La columna `role` solo la cambia un admin (disparador `protect_profile_role`) |
| `addresses` | ALL: propio registro o admin |
| `categories` | SELECT: público; INSERT/UPDATE/DELETE: admin |
| `warehouses` | SELECT: admin o vendor; INSERT/UPDATE/DELETE: admin |
| `businesses` | SELECT: público; INSERT/DELETE: admin; UPDATE: dueño (`owner_id = auth.uid()`) o admin |
| `products` | SELECT: `status = active` o dueño (`vendor_id`) o admin; INSERT/UPDATE/DELETE: dueño o admin |
| `product_variants` / `product_images` | Mismo patrón que `products`, verificado vía join al producto padre |
| `inventory_movements` | SELECT/INSERT: dueño del producto (vendor) o admin |
| `carts` / `cart_items` | ALL: dueño del carrito |
| `orders` | SELECT: comprador, admin, o vendor con algún ítem en el pedido; UPDATE: **solo admin** (el vendedor solo toca sus artículos mediante `vendor_ship_items`). `demo_token` y `stripe_payment_intent_id` no tienen permiso de lectura para usuarios |
| `order_items` | SELECT: vendor del ítem, admin, o dueño del pedido |
| `reviews` | SELECT: público salvo reseñas ocultas (las ven su autor y los admins); INSERT: solo compradores del producto (`reviews_insert_buyers`); UPDATE/DELETE: propio o admin; un trigger fija la marca verificada y solo un admin cambia `is_hidden` |
| `promo_codes` | ALL: **solo admin** — el storefront no puede leer esta tabla con el cliente normal (ver §9.2) |
| `wishlists` | ALL: dueño |
| `app_settings` | SELECT: público; UPDATE: admin |
| `contact_messages` | Sin INSERT directo (se escribe con `submit_contact_message`); ALL: solo admin |
| `seller_applications` | SELECT: propio o admin; INSERT: solo clientes, para sí mismos y como pendiente; sin UPDATE/DELETE |
| `return_requests` / `return_messages` | SELECT: comprador, vendedor del artículo o admin; sin escritura directa |
| `product_questions` | SELECT: público salvo ocultas (las ven su autor y los admins); sin escritura directa |
| `email_outbox`, `admin_audit_log` | SELECT: solo admin; sin escritura directa (las escriben disparadores o el rol de servicio) |
| `data_requests` | SELECT: propio o admin; sin escritura directa |
| `businesses` (clave foránea) | `products.vendor_id` referencia `businesses.owner_id`: un vendedor sin negocio no puede crear productos y un negocio con productos no se puede borrar |

**Principio de diseño explícito en el código:** "RLS ya scopea esto — un vendor consultando la base de datos directamente obtiene el mismo alcance que la UI muestra, porque la base de datos es la que lo aplica." Ninguna Server Action filtra manualmente por rol antes de tocar la BD; todas usan el cliente autenticado normal (`createClient()`) y dejan que RLS decida qué filas son visibles o mutables.

## 7. Autenticación y sesión

- Supabase Auth (email + contraseña). Flujo de registro con confirmación por correo (`signUp` -> mensaje "revisa tu correo").
- Recuperación de contraseña: `resetPasswordForEmail` -> `/recuperar`, enlace de correo lleva a `/restablecer` -> `updateUser({ password })`. Flujo cliente-only, sin ruta de callback en servidor (implica que el proyecto de Supabase usa el flujo implícito de detección de sesión en URL, no PKCE con code exchange).
- Sesión mantenida vía cookies HTTP-only, refrescada en cada request por `updateSession()` (`src/lib/supabase/middleware.ts`), invocada desde `src/proxy.ts`.
- **Login con Google:** no se usa en este despliegue. El botón se retiró (antes era un marcador) y el inicio de sesión es solo con correo y contraseña.
- `requireRole(allowedRoles, locale)` (`src/lib/supabase/auth-helpers.ts`) — guard de servidor usado en todas las páginas de `(admin)`: redirige a `/login` si no hay sesión, a `/` si el rol no matchea.

## 8. Pagos (Stripe) — flujo completo

### 8.1. Cliente Stripe (`src/lib/stripe.ts`)

`getStripe()` construye el cliente **rechazando cualquier clave que no empiece con `sk_test_` o `rk_test_`** — es arquitectónicamente imposible procesar un cargo real con este código, sin importar qué clave se configure.

### 8.2. Creación de sesión de checkout (`(shop)/checkout/actions.ts`)

1. Recalcula el precio de cada línea **desde la base de datos** (nunca confía en el precio que manda el cliente).
2. Convierte a USD si aplica, usando `app_settings.usd_exchange_rate` como única fuente de verdad (misma tasa para lo que se muestra y lo que se cobra).
3. El envío se calcula por tienda: su tarifa o la general de $99 MXN, gratis si esa parte del carrito alcanza `app_settings.free_shipping_threshold_mxn_cents`.
4. La cotización (precios, envío por tienda, cupón de tienda o de la plataforma) la calcula `create_checkout_quote` y se guarda en `checkout_quotes`; a Stripe solo viaja su identificador. El descuento se aplica con un cupón de un solo uso.
5. Construye los `line_items` (uno por variante + uno de "Envío" si aplica) y crea la `checkout.session` con `shipping_address_collection` activo y metadata: `user_id`, `locale`, `ship_to` y `checkout_id`.
6. Redirige al `session.url` de Stripe.

### 8.3. Webhook (`src/app/api/webhooks/stripe/route.ts`)

- Verifica la firma con `STRIPE_WEBHOOK_SECRET`; sin firma válida, 400.
- Eventos que hay que activar en Stripe: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded` y `charge.dispute.created`.
- Solo crea el pedido si `payment_status` es `paid`. Los metadatos se validan con Zod (`src/lib/stripe-metadata.ts`).
- El pedido, sus artículos y el inventario se guardan en una transacción (`place_stripe_order`, solo para el rol de servicio). Los eventos quedan en `stripe_events` y repetirlos no duplica nada.
- Un reembolso total marca el pedido como `refunded`; las disputas solo se registran.
- Prueba local: `stripe listen --forward-to localhost:3000/api/webhooks/stripe` y `stripe trigger checkout.session.completed`.

### 8.4. Confirmación (`(shop)/checkout/confirmacion/`)

- `getOrderBySessionId(sessionId)` — el **`session_id` de Stripe actúa como prueba de propiedad** para poder mostrarle la orden a un comprador invitado (sin cuenta) sin necesitar una policy de RLS adicional. Reintenta hasta 5 veces con 800 ms de espera, porque el webhook llega de forma asíncrona y puede no haber corrido todavía cuando el navegador redirige de vuelta.

## 9. Server Actions (catálogo completo)

Todas con `"use server"`; ninguna usa `service-role` salvo excepción explícita señalada.

| Archivo | Acciones |
|---|---|
| `(shop)/checkout/actions.ts` | `createCheckoutSession`, `getCheckoutContext`, `previewPromoCode` |
| `(shop)/checkout/confirmacion/actions.ts` | `getOrderBySessionId` (usa service-role) |
| `(admin)/admin/actions.ts` | `updateOrderStatus`, `adjustStock`, `createProduct`, `updateProduct`, `deleteProduct`, `updateOrderTracking`, `markMessageRead`, `createPromoCode`, `updateUserRole`, `createBusiness` (valida que el dueño no sea admin y lo promueve a `vendor` antes de insertar), `updateBusiness`, `updateMyBusiness` |
| `(admin)/admin/pedidos/[id]/tracking-input.tsx` (client) | invoca `updateOrderTracking` |
| `(admin)/admin/usuarios/role-select.tsx` (client) | invoca `updateUserRole` |
| `(admin)/admin/mensajes/mark-read-button.tsx` (client) | invoca `markMessageRead` |

### 9.1. Queries de solo lectura (`src/lib/supabase/queries.ts` y `admin-queries.ts`)

Listado no exhaustivo de las más relevantes: `getCategories`, `getCategoryShowcases`, `getFeaturedProducts`, `getProductsByCategory`, `getNewArrivals`, `getBestSellers`, `getProductBySlug`, `getRelatedProducts`, `getWishlistProducts`, `getVariantsForCheckout`, `getProductReviews`, `searchProducts`, `getUserOrders`, `getAppSettings`, `validatePromoCode`, `getOrderDetail`, `getActiveBusinesses`, `getBusinessBySlug`, `getBusinessByOwnerId`, `getProductsByBusiness`, `getMyBusiness`; y del lado admin: `getAdminProducts`, `getAdminProduct`, `getLowStockVariants`, `getAllVariantsForInventory`, `getOrdersForRole`, `getContactMessages`, `getPromoCodes`, `getRevenueByDay`, `getTopProducts`, `getOrderStatusCounts`, `getAdminUsers`, `getBusinesses`, `getBusinessById`.

Los negocios pausados se excluyen del home, categorías, búsqueda y más vendidos mediante `getInactiveVendorIds` + `inactiveVendorFilter`.

### 9.2. Uso de `createServiceRoleClient()` (bypass de RLS) — únicamente en 3 lugares

1. `getBestSellers()` — agregado de ventas sitewide; `order_items` está RLS-restringido a comprador/vendor/admin, así que un visitante normal no puede calcular un ranking global. Falla de forma silenciosa (retorna `[]`) si `SUPABASE_SERVICE_ROLE_KEY` no está configurada, en vez de romper el home.
2. `validatePromoCode()` — `promo_codes` es admin-only por RLS; validar un código ingresado por el cliente necesita leer esa tabla. Mismo fallback silencioso (`{ valid: false }`) si falta la clave.
3. El webhook de Stripe (§8.3) y `getOrderBySessionId` — necesitan escribir/leer sin sesión de usuario autenticada.

**`admin_list_users()` es la excepción deliberada:** en vez de usar service-role para listar usuarios con email, se resolvió con una función Postgres `SECURITY DEFINER` — funciona incluso sin `SUPABASE_SERVICE_ROLE_KEY` configurada localmente.

## 10. Mapa completo de rutas

### Tienda pública (`(shop)`)
`/`, `/categoria/[slug]`, `/producto/[slug]`, `/buscar`, `/carrito`, `/checkout`, `/checkout/confirmacion`, `/ayuda`, `/contacto`, `/terminos`, `/privacidad`, `/negocios`, `/negocio/[slug]`

### Autenticación (fuera de grupos)
`/login`, `/signup`, `/recuperar`, `/restablecer`

### Cuenta del cliente (`(account)`, requiere sesión)
`/cuenta`, `/cuenta/pedidos`, `/cuenta/pedidos/[id]`

### Panel admin/vendedor (`(admin)`, requiere rol `admin` o `vendor`)
`/admin` (resumen), `/admin/productos`, `/admin/productos/nuevo`, `/admin/productos/[id]`, `/admin/inventario`, `/admin/pedidos`, `/admin/pedidos/[id]`, `/admin/analitica`, `/admin/mi-negocio`

### Panel exclusivo admin (además del filtro anterior)
`/admin/mensajes`, `/admin/promociones`, `/admin/usuarios`, `/admin/negocios`, `/admin/negocios/[id]`

### Rutas añadidas
- Panel (admin): `/admin/envios`, `/admin/calendario`, `/admin/pagos`, `/admin/cumplimiento`; `/admin/promociones` ahora también la usa el vendedor para sus cupones de tienda.
- Tienda: `/vender`, `/comparar`, `/negocios`, `/negocio/[slug]`.
- Cuenta: `/cuenta/direcciones`, `/cuenta/devoluciones`, `/cuenta/devoluciones/[id]`, `/cuenta/privacidad`.
- Panel (admin y vendedor): `/admin/devoluciones`, `/admin/devoluciones/[id]`, `/admin/preguntas`, `/admin/mi-negocio` (vendedor).
- Panel (solo admin): `/admin/solicitudes`, `/admin/negocios`, `/admin/resenas`, `/admin/correos`, `/admin/bitacora`, `/admin/privacidad`.
- API: `GET /api/account/export` (descarga de datos del usuario), `GET|POST /api/cron/send-emails` (protegida con `CRON_SECRET`).


### API
`POST /api/webhooks/stripe`, `GET|POST /api/cron/send-emails`, `GET /api/account/export`, `GET /api/orders/[id]/ticket`, `GET /api/reports/fulfillment`

Todas las rutas anteriores existen bajo `/es/...` y `/en/...` (prefijo de locale obligatorio).

## 11. Gestión de estado en cliente (Zustand)

- **`cart-store.ts`** — carrito en el navegador (`localStorage`, `omnara-cart`), con `skipHydration: true` + hook `useCartHydrated()` para evitar parpadeo de hidratación. **Con sesión se sincroniza con las tablas `carts`/`cart_items`** (`src/lib/cart-sync.ts`): al iniciar sesión se lee el carrito guardado, se suma el de invitado (cantidades sumadas, sin pasar del stock, `src/lib/cart-merge.ts`) y solo entonces se guarda cada cambio 600 ms después con `save_my_cart` (reemplazo atómico, *security invoker*). Si hay un cambio sin enviar al recargar, manda el carrito de este navegador. Sigue siendo una comodidad: el cobro recalcula todo en el servidor.
- **`compare-store.ts`** y **`wishlist-store.ts`** — comparador (hasta 4) y favoritos.
- **`currency-store.ts`** — moneda activa (MXN/USD) y `usdExchangeRate`, usada por `useDisplayPrice` para recalcular cada precio mostrado en la UI.

## 12. Variables de entorno

| Variable | Requerida para | ¿Configurada en `.env.local` local? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Cliente Supabase (browser + server) | Sí |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Cliente Supabase | Sí |
| `SUPABASE_SERVICE_ROLE_KEY` | `getBestSellers`, `validatePromoCode`, webhook, confirmación de checkout | **No** — degradan de forma controlada (ver §9.2) |
| `STRIPE_SECRET_KEY` | Cualquier operación de Stripe (`getStripe()` lanza error si falta) | **No** |
| `STRIPE_WEBHOOK_SECRET` | Verificación de firma del webhook | **No** |
| `RESEND_API_KEY`, `EMAIL_FROM` | Envío de correos (sin ellos quedan en cola) | No |
| `CRON_SECRET` | Protege `/api/cron/send-emails` | No |
| `NEXT_PUBLIC_SITE_URL` | Enlaces dentro de los correos | No |

`.env.example` documenta las 5. Ni `.env.local` ni `.env.example` están versionados en git (`.gitignore`: `.env*`).

## 13. Seguridad y buenas prácticas verificadas

- Auditoría completa del historial de git (no solo el HEAD) sin hallazgos de secretos reales filtrados — únicamente `.env.example` (vacío) y `.claude/launch.json` (solo el comando `npm run dev`) estuvieron versionados alguna vez, y se destrackearon.
- `.gitignore` cubre `.env*`, `.vercel`, `.claude`, y un set amplio de certificados/llaves (`*.pem`, `*.key`, `*.crt`, `*.cer`, `*.p12`, `*.pfx`, `*.der`, `.env.vault`).
- El repositorio de GitHub es **público** (`jp-software-dev/omnara-ecommerce`).

## 14. Despliegue

- **Vercel**, proyecto `omnara-ecommerce` (`prj_3wLsc1N7opx6Nly7bIxp4kB5KicP`), integración Git nativa: cada push a `main` dispara un deploy de producción; cada rama/PR genera un preview deployment automático.
- Dominios: `omnara-ecommerce.vercel.app` (+ alias por equipo/rama).
- Build con Turbopack (`bundler: turbopack` en la metadata de cada deployment).
- **Supabase** aloja Postgres/Auth/Storage. Todo el esquema está versionado como SQL en `supabase/migrations` (tablas y políticas originales más los cambios posteriores); se aplica en orden de nombre de archivo sobre un proyecto vacío. **El proyecto de Supabase es compartido**: además de Omnara (esquema `public`) aloja los esquemas `textiles` y `mediagenda` de otras aplicaciones, cuyas migraciones no se incluyen; tampoco se incluyen los datos de demostración del catálogo (ver `supabase/migrations/README.md`).

## 15. Patrones de código recurrentes (para mantener consistencia futura)

- **Money:** enteros en centavos, `formatPrice(cents, currency, locale)` (`src/lib/format.ts`) para mostrar.
- **Textos bilingües en BD:** JSONB `{es, en}` + `pickLocale()`.
- **Textos de UI fuera de BD:** objeto `t` local por componente/página con ternario `locale === "en" ? ... : ...`.
- **Controles optimistas admin** (estado de pedido, rol de usuario, tracking number): `useState` local + `useTransition`, revierte en `catch` y muestra `toast.error`.
- **Guards de acceso:** `requireRole()` en Server Components de página; nunca se confía solo en ocultar el link de navegación.
- **Nunca se confía en el cliente para precio/descuento/stock** — todo se revalida server-side antes de tocar Stripe o la BD.


### Cola de correos y cabeceras

- Cada fila de `email_outbox` se reserva 5 minutos antes de enviarse; los reintentos esperan 2, 4, 8 y 16 minutos y Resend recibe el id como clave de idempotencia.
- `next.config.ts` envía además `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy` y, en producción, `upgrade-insecure-requests`.
### Imágenes

- Las fotos que se ven al abrir una página (portada, galería y las dos primeras tarjetas de cada lista) cargan con `loading="eager"` y `fetchPriority="high"`; el resto, en diferido.
- Se sirven en AVIF y, si el navegador no lo admite, en WebP.
### Anti-bots y sesiones

- Con `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, el registro, el acceso y la recuperación muestran Turnstile; hay que activar el CAPTCHA en Supabase con la clave secreta. Sin la variable no cambia nada.
- Al restablecer la contraseña se cierran las sesiones de otros dispositivos.

### Límite de peticiones

- El pedido simulado admite 5 por visitante y hora, y la cotización de Stripe 30 cada 10 minutos. El visitante se identifica con un hash de su IP (`private.rate_limits`, se purga al día).
- Necesita `SUPABASE_SERVICE_ROLE_KEY` en el servidor. Sin ella la tienda funciona igual, pero sin este límite.
- Las funciones originales siguen accesibles con la clave anónima: falta quitarles ese permiso una vez configurada la clave.

### Segundo factor

- Opcional, con aplicación de autenticación (TOTP), en `/cuenta/seguridad`.
- Quien lo activa debe usarlo para entrar al panel y para ejercer permisos en la base (`private.second_factor_ok`).
- Si pierde el teléfono, el factor se borra desde el panel de Supabase (Authentication, usuarios).

## 16. Calidad: pruebas, integración continua y migraciones

- **Pruebas unitarias** (Vitest, `npm test`): 159 casos en 20 archivos (07/12/2026) sobre envío (incluido el envío por paquete), conversión y formato de moneda, validación, códigos promocionales, direcciones, devoluciones, correos (con escape de HTML), comprobante en PDF, ticket del correo (`withTicketCore` con una base de datos falsa), calendario, retención de pagos, informe de cumplimiento, agrupación de pedidos, contraseñas filtradas, códigos de modelo, lista de deseos y cambios del carrito.
- **Pruebas de extremo a extremo** (Playwright, `npm run e2e`, carpeta `e2e/`): 35 pruebas con el Chrome instalado: humo, accesibilidad con axe-core en las páginas públicas, campos numéricos, carrito guardado y acceso de los tres roles. Las que inician sesión usan las cuentas de `.env.test-accounts` y se omiten si faltan. No crean pedidos. En CI corren contra la compilación de producción si el repositorio tiene las variables de Supabase.
- **CI** (`.github/workflows/ci.yml`): `npm run lint`, `npm run typecheck` y `npm test` en cada pull request y en cada push a `main` y `development`. El build de producción lo hace Vercel.
- **Reglas de base de datos:** `supabase/tests/database_checks.sql` (adjuntos, pagos, envíos, eventos, calendario, motor con reloj simulado, operaciones, cancelación y envío solo a México, analítica, calificaciones, cupón en reembolso total, envío por paquete, notificaciones y permisos) se ejecuta completo en una sola pasada dentro de una transacción que siempre se revierte; no forma parte de la CI. Los pedidos de las secciones de compra se hacen como invitado: el administrador que corre el script sería dueño del pedido y tendría permisos que un invitado no tiene. Además hay pruebas unitarias de `pwned`, `shipping` y `model-code`.
- **Lockfile:** se fijaron `@emnapi/core` y `@emnapi/runtime` para que `npm ci` funcione en Linux con un lockfile generado en Windows.

## 16b. Modo de demostración (sin cuentas externas)

- **Pago simulado:** sin `STRIPE_SECRET_KEY` y con `app_settings.demo_payments_enabled = true`, `createCheckoutSession` llama a `place_demo_order` (SECURITY DEFINER): recalcula precios, envío, promoción y existencias; crea el pedido `DEMO-XXXXXXXX` con `payment_method = 'demo'` y un `demo_token` que protege la confirmación de invitados (`get_demo_order`). Límite de 5 pedidos por comprador y 60 en total por hora. `validate_promo_code` y `best_selling_product_ids` sustituyen a las lecturas con la clave de servicio.
- **Reembolso simulado:** `refundReturn` registra `demo-refund-…` cuando el pedido es de demostración.
- **Comisión y pagos simulados:** `app_settings.commission_bps` (300 = 3 %), tabla `seller_payouts`, `order_items.payout_id`, funciones `seller_balance` y `create_simulated_payout` (solo administrador, bloquea las partidas para no pagarlas dos veces, excluye devoluciones abiertas o reembolsadas). Pantalla `/admin/pagos`.
- **Paqueterías simuladas:** `src/lib/shipping.ts` (guías `SIM-`, tres paqueterías, historial derivado del tiempo) y `ShipmentTimeline` en la página del pedido.
- **Mismo artículo:** atributo `modelo` en todas las categorías y `getSameModelFromOtherBusinesses`.
- **Adjuntos en devoluciones:** bucket privado `return-attachments`, políticas por participante de la devolución (`private.is_return_participant`) y `add_return_message(p_id, p_body, p_attachment)`.

## 16c. Ciclo del pedido: envíos, seguimiento programado y cierre

**Modelo de datos (migraciones `20261114000001` a `21`)**
- `shipments`: un envío por (pedido, vendedor); `vendor_id` puede ser nulo (productos de la propia plataforma, 46 de los 50 del catálogo). Campos: `status`, `carrier`, `tracking_number`, `ship_by` (24 h tras el pago), fechas, `on_hold`, `hold_until`, `delay_minutes`. Un disparador en `order_items` asigna cada artículo a su envío.
- `shipment_events`: historial **solo de agregar** (un disparador impide UPDATE y DELETE). Cada cambio pasa por `private.record_shipment_event`, la única función que mueve un envío (solo hacia adelante; `completed` solo desde `delivered`; `cancelled` solo antes de salir).
- `shipping_calendar` (zona horaria, horario, días laborales), `mx_holidays` (festivos 2026-2028) y `shipment_step_rules` (tiempo de cada paso y si solo ocurre en horario de paquetería). `private.next_business_time` y `private.shipment_step_due` calculan cuándo toca cada paso.
- `shipment_incidents`, `shipment_reminders`, `seller_payouts`, `order_items.delivered_at/completed_at`, estado de pedido `completado`.

**Motor** (`private.advance_shipment`, idempotente): aplica cada paso vencido con la hora en que debía ocurrir; respeta pausa (`on_hold`) y retraso (`delay_minutes`, que se **suma** al siguiente paso y se consume al ocurrir). Se invoca con `pg_cron` cada 5 minutos (`omnara-advance-shipments`), de forma perezosa al abrir un pedido (`advance_order_shipments`) y a mano desde el panel. Otros trabajos: `omnara-shipment-reminders` (cada 30 min) y `omnara-send-emails` (cada 5 min, inactivo hasta que exista el secreto `omnara_cron_secret` en Vault).

**Funciones públicas** (todas `SECURITY DEFINER`, con permisos dentro): `confirm_delivery`, `cancel_shipment`, `order_tracking`, `advance_order_shipments` (comprador o invitado con el token del pedido), `vendor_mark_preparing`, `admin_set_hold`, `admin_force_next_step`, `admin_add_incident`, `shipment_timeline` (proyección con fechas reales y estimadas), `order_ticket` / `order_ticket_for_email` (comprobante), `fulfillment_analytics`, `email_scheduler_status`, `retry_failed_emails`.

**Reglas que dependen de la entrega:** `private.user_purchased` (reseña verificada = envío cerrado), `request_return` (30 días desde `delivered_at`), `seller_balance` / `create_simulated_payout` (envío cerrado y sin devolución abierta). `private.orders_domestic_only` y una restricción de `addresses` limitan el envío a México.

**Correos:** disparadores sobre `shipment_events` (preparando, llegó a tu estado, en reparto, entregado, cierre al vendedor), `shipment_reminders` (recordatorios) e incidentes/cancelaciones. El ticket se arma al **enviar** el correo (`src/lib/email-ticket.ts`), con PDF adjunto (`src/lib/ticket-pdf.ts`, escritor sin dependencias) y ruta de descarga `/api/orders/[id]/ticket`.

**Rendimiento:** lecturas públicas con caché de datos (`unstable_cache`, 30-300 s, etiqueta `catalog`) sobre un cliente de Supabase sin cookies; el cliente del navegador se importa solo al usarse; la portada pasó de 352 a 289 KB de JavaScript.

**Envío por paquete (migración `…20`):** `place_demo_order` cobra la tarifa fija una vez por paquete, es decir por vendedor (y una por la propia plataforma): cada paquete paga salvo que *su* parte del carrito alcance el monto de envío gratis. `computeShippingBySeller` (`src/lib/shipping.ts`) replica el cálculo para mostrarlo en el checkout; quien cobra es siempre la base de datos.

**Calificación del envío (migración `…18`):** tabla `shipment_ratings` y `rate_shipment(p_shipment, p_rating, p_comment, p_token)`: solo con el envío cerrado, de 1 a 5, una vez; un invitado usa el token del pedido. La calificación forma parte de `order_tracking`.

**Cupón en reembolso total (migración `…19`):** `mark_return_refunded` devuelve el uso del código promocional solo cuando todos los artículos del pedido quedaron reembolsados (el pedido pasa a `refunded`); un reembolso parcial lo conserva.

**Notificaciones dentro del sitio (migración `…21`):** tablas `notifications` y `notification_preferences` (RLS: solo su dueño; sin políticas de escritura en `notifications`). Las crea el disparador `private.trg_notify_shipment_event` sobre `shipment_events` (hitos para el comprador con cuenta, «nueva venta» para el vendedor) a través de `private.notify`, que respeta las preferencias y nunca bloquea el movimiento del envío. Lectura con `my_notifications`, `my_unread_notification_count` y `mark_notifications_read`. El componente `notifications-bell.tsx` consulta cada 60 s mientras la pestaña está visible. Los invitados solo reciben correo.

**Alerta de cambios en el carrito:** `src/lib/cart-prices.ts` compara lo guardado al agregar el artículo con lo vigente (precio, existencias, disponibilidad); la acción `getCurrentVariants` (datos públicos) lo consulta y `CartPriceAlert` avisa en el carrito y el checkout; `syncWith` del store alinea el carrito. El pedido siempre se cobra al precio actual.

**Páginas de error:** `[locale]/error.tsx` (es/en, reintento, muestra el `digest` que coincide con la línea del log del servidor) y `global-error.tsx` para fallos del layout raíz. En producción no hubo errores de ejecución en 7 días; el plan Hobby de Vercel conserva los logs 1 hora y no admite drains.

**Pedidos por estado y páginas de negocio:** `/cuenta/pedidos` agrupa por estado (`src/lib/order-groups.ts`); `/negocios` y `/negocio/[slug]` usan el patrón «núcleo + versión en caché» (`unstable_cache`, etiqueta `catalog`, `revalidateTag("catalog","max")` desde `invalidateCatalog`).

**Códigos de modelo y datos de ejemplo:** la migración `…22` asigna a cada producto activo un código `modelo` interno (`OMN-AUD-001`…; no son códigos de fabricante) y `supabase/seed/sample_orders.sql` crea 7 pedidos de invitado, uno por estado (confirmado, preparando, enviado, en reparto, entregado, cerrado con calificación y cancelado) con las funciones reales; el programador sigue moviendo los que no son finales.

**Ticket del correo:** la lógica vive en `email-ticket-core.ts` (sin `server-only`, probada con una base falsa) y `email-ticket.ts` es solo el envoltorio. `order_ticket_for_email` solo la puede ejecutar `service_role`; el ticket no incluye `demo_token`, identificadores de usuario ni datos de pago.

## 17. Seguridad y privacidad añadidas

- **Validación en servidor** con zod (`src/lib/validation.ts`, `src/lib/addresses.ts`) en productos, negocios, códigos promocionales, variantes, direcciones, devoluciones, preguntas y contacto.
- **Contacto:** sin INSERT público directo; `submit_contact_message` valida y limita a 3 mensajes por correo y 40 en total por hora; la acción del servidor añade un campo trampa contra bots.
- **Bitácora de administradores:** disparadores que registran quién cambió qué columnas, solo para acciones de administradores, sin copiar datos personales y sin posibilidad de editar o borrar.
- **Almacenamiento:** el bucket `product-images` limita tamaño (5 MB) y tipos, y cada vendedor solo escribe en su carpeta; `seller-documents` es privado y solo lo leen administradores.
- **Privacidad:** aviso y términos redactados para un proyecto educativo de demostración (ningún producto es real; pagos de prueba; envíos y devoluciones simulados), exportación de datos del usuario y solicitudes de eliminación atendidas por un administrador.
- **Contraseñas filtradas:** `src/lib/pwned.ts` consulta el rango de Have I Been Pwned enviando solo los primeros 5 caracteres del hash SHA-1 (k-anonimato) al registrarse o restablecer la contraseña; si el servicio no responde, no bloquea. La opción del panel de Supabase queda como refuerzo opcional.

- **Correos:** cada plantilla añade un aviso de que Omnara es un proyecto educativo de demostración y de que el pedido es de prueba, para que no se confunda con una compra real.

## 18. Nexo (28 nov – 7 dic 2026): catálogo, tiendas, envío por tienda, cupones y carrito guardado

Migraciones `20261128120000` a `20261128121100` (aditivas e idempotentes). Detalle en [OM-BD-01](OM-BD-01-Modelo-de-Datos.md).

- **`products`:** `item_condition` (`new`/`used`), `condition_note`, `compare_at_price_mxn_cents` (mayor que el precio).
- **`businesses`:** `tagline`, `seller_type` (`professional`/`individual`), `verified_at`, `city`, `state`, `is_official`, `shipping_cost_mxn_cents` (nulo = tarifa general), `shipping_prep_days_min/max`, `return_window_days` (0–90; 30 por defecto) y `return_shipping_paid_by`. El disparador `businesses_protect_admin_fields` impide que el dueño cambie campos reservados (como `verified_at`).
- **Seguir tiendas:** `business_follows` (RLS propia) y `business_followers_count`. **Calificación por producto:** vista `product_ratings`.
- **Solicitud de vendedor:** `seller_applications` guarda tipo, datos legales, últimos 4 dígitos de la cuenta, `requested_slug`, ciudad y estado; `approve_seller_application` los copia a la tienda.
- **Liquidaciones:** `seller_payouts.status`, `adjustments_cents`, `held_reason`. **Finanzas:** `seller_sales_by_day`.
- **Totales por envío:** `shipments.subtotal_cents`, `shipping_cents`, `discount_cents`, `total_cents`; su suma es `orders.total_cents`. `place_demo_order` cobra a cada tienda su `shipping_cost_mxn_cents` (o la tarifa general de 9900) y es gratis si *su* parte alcanza el umbral. `shipping_schedule()` da el horario y los festivos a invitados para estimar la entrega (`src/lib/delivery-estimate.ts`).
- **Cupones de tienda:** `business_coupons` (RLS: dueño y administrador), `validate_coupon` (primero globales, luego de tienda) y `orders.store_coupon_id`. El descuento cae solo en el paquete de esa tienda y se devuelve en reembolsos totales y cancelaciones.
- **Carrito guardado:** índice único `carts_one_per_user` y `save_my_cart` (§11).
- **Límites conocidos:** `request_return` aplica 30 días fijos desde la entrega aunque `return_window_days` sea distinto.

