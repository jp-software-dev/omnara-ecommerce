# OMNARA

### Arquitectura del sistema · Versión 1.2

Describe las capas, los componentes, el flujo de una petición, las decisiones técnicas y los flujos principales.

| Responsable elaboración | Responsable aprobación | Fecha | Versión |
| --- | --- | --- | --- |
| Juan Pablo Mercado | NA (No aplica) | 27/12/2026 | 1.2 |

## 1. Introducción

Omnara es una aplicación **Next.js 16 (App Router)** con **Supabase** como backend (Postgres, Auth, Storage). No hay un servidor de API propio: las páginas son *Server Components*, las mutaciones son *Server Actions* y las reglas críticas viven **en la base de datos** (RLS y funciones `SECURITY DEFINER`). Hay cinco rutas HTTP (§7) para lo que no encaja en una acción. Las funciones de Vercel corren en la región `pdx1`, junto a la base de datos.

> **Next.js 16 rompe convenciones anteriores.** El *middleware* ya no es `middleware.ts`, sino `src/proxy.ts` con `export async function proxy(request)`. `AGENTS.md` remite a `node_modules/next/dist/docs/` antes de escribir código de framework.

## 2. Vista general

```mermaid
flowchart TB
  N["Navegador (escritorio o celular)"]
  subgraph V["Vercel: aplicación Next.js"]
    PX["src/proxy.ts: i18n + sesión de Supabase"]
    SC["Server Components: páginas por grupo (shop, account, admin)"]
    SA["Server Actions: mutaciones"]
    RT["Rutas /api: webhook, cron, export, ticket, reporte"]
  end
  subgraph SB["Supabase"]
    AU["Auth"]
    PG[("Postgres: RLS + funciones SECURITY DEFINER")]
    ST["Storage: product-images, seller-documents, return-attachments"]
    CR["pg_cron + pg_net"]
  end
  STR["Stripe (modo de prueba)"]
  RS["Resend (correo)"]
  N --> PX --> SC
  N --> SA
  SC --> PG
  SA --> PG
  RT --> PG
  N --> AU
  STR -- "webhook firmado" --> RT
  SA --> STR
  RT --> RS
  CR --> PG
  CR -- "cada 5 min, con secreto" --> RT
```

## 3. Capas y componentes

| Capa | Carpeta | Responsabilidad |
| --- | --- | --- |
| Proxy | `src/proxy.ts` | Aplica `next-intl` (prefijo de idioma) y refresca la sesión de Supabase en cada petición (`src/lib/supabase/middleware.ts`) |
| Páginas | `src/app/[locale]/(shop)`, `(account)`, `(admin)`, `login`, `signup`, `recuperar`, `restablecer`, `verificacion` | Server Components; los grupos separan *layouts* sin cambiar la URL |
| Mutaciones | `actions.ts` junto a cada página y `src/app/actions/*` | Server Actions con `"use server"`: validan con zod y llaman a la base |
| Rutas HTTP | `src/app/api/*` | Webhook de Stripe, cron de correos, exportación de datos, ticket PDF y reporte CSV |
| Componentes | `src/components/{ui,shop,admin,auth}` | `ui/` son primitivos shadcn/ui sobre Base UI; el resto son piezas de cada área |
| Dominio puro | `src/lib/*.ts` | Lógica sin E/S y probada: carrito (`cart-merge`, `cart-prices`), envío (`shipping`, `delivery-estimate`), finanzas (`finance`, `payout-hold`), correos (`email-*`), devoluciones, validación |
| Acceso a datos | `src/lib/supabase/` | Clientes (`client`, `server`, `public`, `service-role`), consultas (`queries`, `admin-queries`) y tipos generados (`types.ts`) |
| Estado en el cliente | `src/stores/` | Zustand: `cart-store`, `compare-store`, `currency-store`, `wishlist-store` |
| i18n | `src/i18n/`, `src/messages/` | Enrutamiento, navegación y mensajes `es.json`/`en.json` |
| Base de datos | `supabase/migrations`, `seed`, `tests` | Esquema versionado, datos de ejemplo y script de reglas |
| Pruebas | `*.test.ts`, `e2e/` | Vitest y Playwright |

## 4. Flujo de una petición

1. El navegador pide `/es/...` o `/en/...`. `proxy.ts` resuelve el idioma y refresca la sesión (cookies HTTP-only).
2. La página (Server Component) decide el acceso: `requireRole(roles, locale)` redirige a `/login` sin sesión y a `/` si el rol no coincide. Ocultar un enlace nunca es la protección.
3. Las consultas usan el cliente autenticado (`createClient()`); **RLS decide qué filas se ven**. Las lecturas públicas usan un cliente sin cookies con caché (`unstable_cache`, etiqueta `catalog`).
4. Una mutación entra por una Server Action: valida con zod, llama a una función SQL o a una tabla con RLS y, si cambia el catálogo, invalida la caché (`revalidateTag("catalog","max")`).
5. Dinero, existencias y permisos se deciden en la base; el cliente solo elige *qué* comprar.

## 5. Internacionalización

- `next-intl` con `es` (por defecto) y `en`, `localePrefix: "always"`.
- Los textos de la base (nombres, descripciones) son JSONB `{es, en}` y se leen con `pickLocale()`.
- Los textos de interfaz están en transición: **nueve secciones** viven en `src/messages/*.json` (`common`, `home`, `adminBusiness`, `landing`, `storeCard`, `storeProducts`, `storePage`, `adminHome`, `venderPage`) y una prueba (`messages.test.ts`) exige que `es.json` y `en.json` tengan las mismas claves. El resto de pantallas conserva el patrón anterior, un objeto `t` local con `locale === "en" ? … : …`. Migrar esas pantallas a los archivos de mensajes es trabajo pendiente.

## 6. Decisiones técnicas

| Decisión | Motivo |
| --- | --- |
| RLS en todas las tablas y funciones `SECURITY DEFINER` para escrituras sensibles | Un vendedor que consulte la base directamente obtiene el mismo alcance que la interfaz; no se repiten reglas en cada acción |
| Dinero en enteros (centavos) | Evita errores de redondeo |
| Una sola tasa de cambio (`app_settings.usd_exchange_rate`) | Lo que se muestra y lo que se cobra coinciden |
| El servidor recalcula precio, envío, descuento y stock | El carrito del navegador es comodidad, no fuente de verdad |
| Pedido creado por webhook firmado e idempotente | El resultado del pago es asíncrono; el `session_id` sirve de prueba de propiedad para invitados |
| Un envío por tienda (`shipments`) con eventos solo de agregar | Cada paquete tiene su propio seguimiento y su historial no se puede reescribir |
| Motor de envíos en la base (`private.advance_shipment`, `pg_cron`) | Idempotente, con la hora en que cada paso debía ocurrir; también se aplica al abrir un pedido |
| Carrito guardado con `save_my_cart` (*security invoker*) | RLS sigue decidiendo quién escribe; reemplazo atómico de líneas |
| Clave de servicio en pocos lugares | Mínimo privilegio. Se usa en el webhook, la confirmación de invitado, el envío de correos y poco más; `admin_list_users`, `validate_promo_code` y `best_selling_product_ids` se resolvieron con funciones SQL |
| Modo demostración con `place_demo_order` | El proyecto se puede probar de punta a punta sin cuentas externas |
| Cola de correos en la base (`email_outbox`) | Un fallo del proveedor no bloquea la operación; hay reintentos |
| Migraciones aditivas e idempotentes | Se pueden ejecutar más de una vez sin perder datos |

## 7. Rutas HTTP (no son Server Actions)

| Ruta | Método | Para qué | Protección |
| --- | --- | --- | --- |
| `/api/webhooks/stripe` | POST | Crear el pedido al confirmarse el pago y registrar reembolsos y disputas | Firma con `STRIPE_WEBHOOK_SECRET` |
| `/api/cron/send-emails` | GET/POST | Enviar correos pendientes | `CRON_SECRET` compartido |
| `/api/account/export` | GET | Descargar los datos del usuario | Sesión |
| `/api/orders/[id]/ticket` | GET | Descargar el comprobante en PDF | Dueño del pedido o token |
| `/api/reports/fulfillment` | GET | CSV del reporte de cumplimiento | La función SQL decide el alcance (admin todo, vendedor lo suyo) |

El detalle está en [OM-API-01](OM-API-01-Especificacion-de-la-API.md). Además, Next.js genera `/sitemap.xml` (catálogo en los dos idiomas, se renueva cada hora), `/robots.txt` (excluye API, panel, cuenta, carrito, checkout y verificación) y el manifiesto para instalar el sitio. Producto, categoría y tienda publican URL canónica, `hreflang` y Open Graph; el producto añade datos estructurados `Product` (`src/lib/seo.ts`).

## 8. Flujos principales

### 8.1 Pago con Stripe

```mermaid
sequenceDiagram
  actor C as Comprador
  participant K as Checkout (Server Action)
  participant S as Stripe
  participant W as /api/webhooks/stripe
  participant D as Postgres
  C->>K: createCheckoutSession(items, moneda, cupón)
  K->>D: server_create_checkout_quote (límite, precios, envío por tienda, cupón)
  K->>S: Crea la sesión con la cotización (cupón efímero si aplica)
  K-->>C: Redirige a Stripe
  C->>S: Paga (tarjeta de prueba)
  S->>W: checkout.session.completed (firmado)
  W->>D: place_stripe_checkout: todo en una transacción, una vez por pago
  C->>K: Vuelve a la confirmación (session_id)
  K->>D: Busca el pedido (hasta 5 intentos de 800 ms)
```

### 8.2 Pago de demostración

`createCheckoutSession` detecta que no hay clave de Stripe y llama a `server_place_demo_order`, que aplica el límite por visitante y ejecuta `place_demo_order` (solo si `demo_payments_enabled` está activo). Esta última recalcula precios, envío **por tienda**, cupón (global o de tienda), existencias y moneda; crea el pedido `DEMO-XXXXXXXX` con un `demo_token`, los envíos y los totales por paquete (su suma es `orders.total_cents`). La ruta con Stripe aplica las mismas reglas de envío y cupones por tienda mediante la cotización `create_checkout_quote`.

### 8.3 Del pago al cierre del envío

```mermaid
sequenceDiagram
  participant D as Postgres
  participant P as pg_cron (5 min)
  participant V as Vendedor
  actor C as Cliente
  D->>D: Pedido pagado: un envío por tienda (confirmed)
  P->>D: advance_shipment aplica los pasos vencidos
  V->>D: vendor_mark_preparing
  D-->>C: Correos y notificaciones por hito
  P->>D: shipped, in_transit, arrived_state, out_for_delivery, delivered
  C->>D: confirm_delivery (cierra el envío: completed)
  D-->>V: Partida liquidable (sin devolución abierta)
```

### 8.4 Carrito entre dispositivos

```mermaid
sequenceDiagram
  participant L as Carrito local (Zustand)
  participant Y as cart-sync
  participant D as Postgres
  Note over L,D: El usuario inicia sesión
  Y->>D: Lee el carrito guardado
  Y->>L: Suma el carrito de invitado (sin pasar del stock)
  L-->>D: A partir de aquí, cada cambio se guarda 600 ms después (save_my_cart)
```

### 8.5 Segundo factor (opcional)

```mermaid
sequenceDiagram
  actor U as Usuario
  participant A as Supabase Auth
  participant S as Sitio
  participant D as Postgres
  U->>S: /cuenta/seguridad: escanea el código QR (TOTP)
  U->>A: Inicia sesión con contraseña (aal1)
  S->>U: Redirige a /verificacion
  U->>A: Código de 6 dígitos (aal2)
  S->>D: Panel: is_admin / is_vendor exigen aal2
```

## 9. Seguridad por diseño

- Roles verificados en cada página (`requireRole`) y, sobre todo, en RLS.
- Validación con zod; entradas externas nunca llegan a SQL sin parámetros.
- Webhook firmado, atómico e idempotente (tabla `stripe_events`), con el cliente de Stripe bloqueado a claves de prueba.
- Límite de peticiones por visitante al crear pedidos simulados y cotizaciones; las funciones originales ya no se pueden llamar desde el navegador.
- Segundo factor opcional, exigido también por la base de datos para permisos de administrador y vendedor.
- Disparadores que impiden cambiarse el rol o marcar un producto como destacado sin ser administrador.
- `demo_token` y `stripe_payment_intent_id` no se leen con la sesión de un usuario (permisos por columna).
- La URL de regreso del pago solo acepta direcciones conocidas del sitio.
- Bucket de documentos privado, enlaces temporales firmados y adjuntos solo para participantes de la devolución.
- CSP, HSTS, COOP, CORP y demás cabeceras en `next.config.ts`.
- Bitácora de administradores de solo agregar.

El detalle de requisitos de seguridad está en [OM-ERS-01](OM-ERS-01-Requisitos.md) §3.1.

## 10. Rendimiento y observabilidad

| Práctica | Cómo está resuelta |
| --- | --- |
| Imágenes | `next/image` en AVIF/WebP, copias guardadas 30 días y carga diferida fuera de pantalla |
| CDN, compresión, caché de estáticos y varias instancias | Las da Vercel |
| Caché de datos | `unstable_cache` de Next (no se usa Redis) |
| Tareas lentas | Cola de correos `email_outbox` procesada con `pg_cron` |
| Límite de espera | Stripe 10 s, Resend 10 s, Have I Been Pwned 3 s y Supabase desde el servidor 10 s (`fetch-timeout.ts`) |
| Consultas repetidas | La sesión se consulta una vez por petición (`current-user.ts`) |
| Listas largas | Búsqueda en páginas de 24; categorías muestran 24 y «Ver más» |
| Esqueletos de carga | Búsqueda, tiendas, comparar, cuenta y panel. Producto y categoría no llevan, para conservar el error 404 correcto |
| Interfaz optimista | Seguir tienda y favoritos (se revierte si falla) |
| Trazas | OpenTelemetry con `@vercel/otel` (`src/instrumentation.ts`) |
| Velocidad de usuarios reales | Vercel Speed Insights, sin cookies |
