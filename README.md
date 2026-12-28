# Omnara — Marketplace con varios vendedores

![Next.js](https://img.shields.io/badge/next.js-%23000000.svg?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/supabase-%233ECF8E.svg?style=for-the-badge&logo=supabase&logoColor=white)
![Stripe](https://img.shields.io/badge/stripe-%23635BFF.svg?style=for-the-badge&logo=stripe&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2306B6D4.svg?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/vercel-%23000000.svg?style=for-the-badge&logo=vercel&logoColor=white)

**Demo en vivo:** [omnara-ecommerce.vercel.app](https://omnara-ecommerce.vercel.app)

**Omnara** es un marketplace al estilo de Mercado Libre: en lugar de una tienda que vende su propio inventario, varios negocios estudiantiles independientes venden lado a lado con un solo catálogo, un solo carrito y un solo pago. Los clientes recorren productos de todos los vendedores, pagan una vez, siguen su pedido y reseñan lo que compraron; cada negocio administra sus productos, inventario y ventas desde un panel limitado a su rol, y un administrador supervisa toda la plataforma.

Se construyó como proyecto universitario (IUEM — *Comercio Electrónico* e *Ingeniería de Software I*) y está organizado según los conceptos de esas materias: los participantes de una operación de comercio electrónico, las funciones centrales de la plataforma, el proceso de pago, la división entre front-end y back-end, y las ventajas y retos de vender en línea. Esas correspondencias se explican más abajo.

> **Proyecto de demostración:** **Ningún producto es real y no se vende nada**: productos, precios, negocios, pedidos, guías, devoluciones y reembolsos son datos de ejemplo que simulan un marketplace. El cliente de Stripe se niega a arrancar con una clave que no sea de modo de prueba, así que nunca puede hacer un cargo real. Usa la tarjeta de prueba `4242 4242 4242 4242`, cualquier fecha futura y cualquier CVC, y datos de ejemplo en lugar de información personal real.

## 🌟 Lo más destacado

* **Marketplace con varios vendedores:** los negocios envían su solicitud, un administrador los aprueba y cada uno obtiene una tienda pública, un panel de productos e inventario y sus propios pedidos, devoluciones y estadísticas.
* **Un solo pago entre vendedores**, con Stripe y confirmado por un webhook con firma verificada; cada vendedor envía y rastrea **sus propios artículos**.
* **Confianza integrada:** reseñas solo de compradores reales (con una insignia de *compra verificada* calculada por la base de datos), calificación de vendedores, preguntas y respuestas públicas, comparación de productos y un flujo de devolución, reembolso y disputa.
* **Tres roles** (cliente, vendedor y administrador) aplicados con Row Level Security en la base de datos, no solo en la interfaz.
* **Bilingüe (ES/EN) y multimoneda (MXN/USD)**, y el importe que cobra Stripe sale del mismo tipo de cambio que se muestra en pantalla.
* **Seguridad y privacidad:** validación en el servidor, bitácora administrativa de solo inserción, formulario de contacto con límite de envíos, términos y aviso de privacidad redactados para una demostración, y solicitudes de exportación y eliminación de datos.
* **Rendimiento:** lecturas públicas en caché, esqueletos de carga, búsqueda paginada, índices en la base y medición con Vercel Speed Insights (sin cookies).
* **Calidad:** pruebas unitarias y SQL, integración continua en cada pull request, pruebas de humo de extremo a extremo, revisión automática de accesibilidad (axe-core, WCAG 2.1 AA) y el SQL de cada cambio de base versionado en `supabase/migrations`.

## ✨ Funciones

### Marketplace
* **Solicitudes de vendedor.** Cualquiera puede solicitar en `/vender` con los datos de su negocio y un documento de identidad (guardado en un bucket privado que solo leen los administradores). Un administrador la revisa en `/admin/solicitudes` y la aprueba con un identificador de URL editable o la rechaza con un motivo; la aprobación cambia el rol del usuario, crea el negocio y cierra la solicitud en una sola transacción.
* **Tiendas.** Cada negocio tiene página pública en `/negocio/[slug]`, aparece en el directorio `/negocios`, sube su propio logotipo y portada y tiene una **calificación de vendedor** (promedio de las reseñas visibles de sus productos).
* **Gestión de productos.** Los vendedores crean productos, suben imágenes (portada y eliminación) y agregan o quitan variantes (SKU, talla, color, precio especial, existencias) desde la página del producto, sin tocar SQL.
* **«Vendido por» en todas partes.** Las tarjetas y páginas de producto dicen quién vende cada artículo; las categorías se pueden **filtrar por vendedor** y la búsqueda también encuentra **nombres de negocios**.
* **Pausar un vendedor.** Desactivar un negocio oculta su tienda y retira sus productos del inicio, las categorías, la búsqueda y los más vendidos.
* **Un solo pago entre vendedores.** Un carrito puede mezclar negocios y se paga una vez, generando un solo pedido; cada vendedor ve únicamente los pedidos que contienen sus artículos.

### Experiencia de compra
* **Catálogo completo en `/buscar`** con filtros de ofertas, segunda mano y tienda oficial.
* **Catálogo por categorías**, búsqueda en vivo, filtros y orden, secciones de destacados, novedades y más vendidos, productos relacionados, lista de deseos con avisos, guía de tallas y selección de variante con existencias propias.
* **Portada y categorías en 3D.** Carrusel 3D con giro automático, tarjetas con inclinación y galería de producto ampliable.
* **Página 404 propia** en los dos idiomas, con accesos al inicio y a los productos.
* **Comparación de productos.** Hasta cuatro lado a lado (mejor precio resaltado, vendedor, calificación, tallas y colores disponibles, especificaciones) y un bloque *Comparar con otros negocios* en cada producto (misma categoría, otro vendedor).
* **Carrito y pago.** Carrito persistente, compra como invitado o con sesión, códigos promocionales, cálculo de envío y recibo imprimible. Quien tiene sesión guarda una **libreta de direcciones** (`/cuenta/direcciones`) y elige una al pagar.
* **Pedidos.** Historial con indicador de estado, **envío y rastreo por artículo** en el recibo y calificación con estrellas de cada entrega.
* **Aviso en el carrito.** Si un producto cambió de precio o existencias, o dejó de estar disponible desde que se agregó, el carrito y el pago muestran un aviso antes de pagar, y un botón actualiza el carrito.
* **Devoluciones, reembolsos y disputas.** El comprador puede devolver un artículo enviado dentro de 30 días; el vendedor aprueba o rechaza; un rechazo se puede escalar a Omnara; el administrador reembolsa mediante Stripe. Comprador, vendedor y administrador conversan en un mismo hilo, y el importe del reembolso se calcula en la base de datos (precio del artículo menos su parte del descuento; sin el envío).
* **Reseñas y preguntas.** Solo los compradores pueden reseñar un producto y la insignia la pone la base de datos, nunca el cliente. Cualquier usuario con sesión puede hacer una pregunta pública al vendedor. Los administradores pueden ocultar una reseña o pregunta sin borrarla.
* **Atención al cliente.** Formulario de contacto que llega a una bandeja del administrador y un centro de ayuda.
* **Bilingüe y multimoneda.** Interfaz en español e inglés (incluidos acceso y registro) y un selector MXN/USD que recalcula todos los precios y el importe que cobra Stripe.

### Operación
* **Inventario** por variante, alertas de existencias bajas, descuento automático al pagar e historial de movimientos.
* **Promociones** (códigos porcentuales o fijos con mínimo, límite y vigencia) validadas en el servidor y aplicadas con un cupón temporal de Stripe.
* **Estadísticas** para administradores y para cada vendedor: ventas por día, productos principales, pedidos pagados y ticket promedio, calculados con los artículos propios del vendedor (las ventas en USD se convierten a MXN al tipo actual).
* **Avisos por correo** (confirmación de pedido, venta nueva, artículo enviado, devoluciones, disputas, resultado de solicitudes), encolados por disparadores de la base y enviados con Resend; la cola se revisa en `/admin/correos`.
* **Usuarios, roles y moderación:** gestión de usuarios y roles, moderación de reseñas y preguntas y bandeja de devoluciones.

### Seguridad y privacidad
* **Row Level Security en todo;** cada escritura delicada (devoluciones, solicitudes, preguntas, moderación, peticiones de datos) pasa por una función `SECURITY DEFINER` que comprueba quién llama.
* **El servidor manda sobre el dinero:** precios, envío, descuentos, reembolsos y conversión de moneda se recalculan en el servidor; el cliente solo elige *qué* comprar.
* **Webhook de Stripe con firma verificada e idempotente**, **candado de modo de prueba**, reembolsos idempotentes y CSP con las cabeceras de seguridad habituales.
* **Validación en el servidor** (zod) de productos, negocios, códigos, variantes, direcciones, devoluciones, preguntas y contacto.
* **Protección contra abuso:** el formulario de contacto solo acepta mensajes a través de una función de base de datos que valida y limita (3 por dirección y 40 en total por hora), además de un campo trampa.
* **Bitácora de administración** (`/admin/bitacora`): quién cambió qué campos, escrita por disparadores, de solo inserción y sin copiar datos personales.
* **Privacidad:** términos y aviso de privacidad (ES/EN) que declaran que es un proyecto de demostración sin ventas reales, exportación de datos personales (`/cuenta/privacidad`) y solicitudes de eliminación de cuenta atendidas por un administrador.
* **Segundo factor opcional** y cierre de las demás sesiones al restablecer la contraseña.
* **Límite de peticiones** por visitante en el pago.
* **Privilegio mínimo y cuidado de secretos:** la clave *service-role* se usa en pocos puntos concretos; los archivos `.env*` y de claves están excluidos de git.

## 🎓 Relación con el contenido de la materia

### Participantes de una operación

| Participante | En Omnara |
| --- | --- |
| **Cliente**: busca y compra | Clientes invitados o registrados |
| **Empresa**: ofrece productos | Negocios vendedores (rol `vendor` + tabla `businesses`) |
| **Plataforma**: hace posible la operación | Esta aplicación Next.js y su panel de administración |
| **Proveedor de pagos**: procesa y autoriza el pago | Stripe Checkout (modo de prueba) |
| **Logística**: almacenamiento, envío y entrega | Costo de envío, libreta de direcciones, envío y guía por vendedor |
| **Proveedor tecnológico**: alojamiento, infraestructura y software | Vercel (alojamiento) y Supabase (base de datos, acceso y archivos) |

### Funciones de la plataforma

| Función | Dónde está |
| --- | --- |
| Catálogo de productos | Páginas de categoría y producto, búsqueda y tiendas |
| Cuentas de clientes | Supabase Auth: registro, acceso, recuperación de contraseña y `/cuenta` |
| Carrito de compra | Almacén de Zustand en el navegador, guardado en la base de datos para quien tiene sesión |
| Gestión de pedidos | Pedidos, estados, rastreo, comprobantes y vistas de administrador y vendedor |
| Inventario | Existencias por variante, alertas e historial de movimientos |
| Pagos | Stripe Checkout + webhook |
| Promociones | Códigos promocionales (globales, del administrador, y por tienda, de cada vendedor) |
| Reseñas y reputación | Reseñas verificadas, calificaciones, preguntas y comparación |
| Devoluciones y reembolsos | Solicitudes, disputas y reembolsos de Stripe |
| Notificaciones | Correos transaccionales |
| Atención al cliente | Bandeja de contacto y centro de ayuda |

### Qué pasa al agregar un producto al carrito

| Paso del flujo de la materia | Implementación |
| --- | --- |
| El cliente selecciona el producto | Selector de variante en la página del producto |
| La plataforma registra la selección | `useCartStore` (Zustand, `localStorage`) |
| Se consulta la información del producto | Los datos llegan de Supabase mediante consultas del servidor |
| Se verifica la disponibilidad | La cantidad se limita a las existencias al agregar; el servidor las vuelve a revisar al pagar |
| Se actualiza el carrito | Página del carrito: cantidad, quitar y estado vacío |
| Se calcula el importe | Subtotal en el cliente solo para mostrar; el importe cobrado siempre se recalcula en el servidor |

La idea clave (*la información debe mantenerse sincronizada entre interfaz, servidor y base de datos*) es la razón por la que el cliente nunca decide un precio: el carrito es una comodidad y el servidor es la fuente de verdad.

### El proceso de pago

`Datos del cliente → plataforma de comercio electrónico → pasarela de pago (Stripe) → institución financiera → autorización o rechazo → confirmación a la tienda`

El último paso es el que la materia marca como esencial («la tienda necesita conocer el resultado para continuar el pedido»). Omnara lo resuelve con un **webhook de Stripe con firma verificada** que crea el pedido, descuenta existencias y registra el historial. La página de confirmación consulta el pedido por un momento, porque el webhook es asíncrono, y usa el identificador de sesión de Stripe como prueba de propiedad para que un invitado vea su recibo.

### Front-end y back-end

| Front-end = interacción | Back-end = procesamiento |
| --- | --- |
| Inicio, catálogo y páginas de producto | Componentes de servidor, *server actions* de Next.js y la ruta del webhook de Stripe |
| Carrito, formularios y botones | Postgres de Supabase (datos, acceso y archivos) con RLS |
| Paneles de vendedor y administrador | Inventario, pedidos, usuarios y pagos |

### Ventajas y retos del comercio electrónico

| Reto | Cómo lo atiende Omnara |
| --- | --- |
| Seguridad informática | RLS, CSP, validación en el servidor, claves con privilegio mínimo, límite de abuso y bitácora |
| Fraudes | El pago lo procesa Stripe, se verifica la firma del webhook y hay candado de modo de prueba; los vendedores presentan un documento de identidad antes de vender |
| Protección de datos personales | Datos mínimos, RLS los limita a su dueño, bucket privado para identificaciones, exportación y eliminación de datos y aviso de privacidad |
| Competencia | Varios vendedores comparten catálogo; la comparación, las calificaciones y los filtros ayudan a elegir |
| Logística | Costo de envío, libreta y copia de la dirección, envío por vendedor con rastreo y avisos (aún sin integración con paqueterías) |
| Devoluciones | Flujo de 30 días con decisión del vendedor, escalamiento de disputas y reembolsos de Stripe |
| Confianza del consumidor | Reseñas de compra verificada, calificaciones, preguntas, moderación y tiendas públicas |
| Disponibilidad y dependencia tecnológica | Alojamiento administrado en Vercel y Supabase |
| Costos de envío | Umbral de envío gratis y tarifa fija configurables |
| Cumplimiento legal | Términos y aviso de privacidad de demostración: declaran que ningún producto es real ni se vende, que los pagos son de prueba y que envíos, devoluciones y reembolsos son simulados |
| Experiencia de usuario | Adaptable, bilingüe, foco visible y soporte de movimiento reducido |

## 🔭 Trabajo futuro

Omnara es un marketplace de demostración completo. Límites conocidos y siguientes pasos si se llevara a producción:

* **Movimiento de dinero real.** Los pagos a vendedores y la comisión del 3 % existen como un libro contable *simulado* (no se mueve dinero). Repartir un pago real entre vendedores requeriría Stripe Connect, con cuenta y alta de cada vendedor.
* **Paqueterías reales.** Las guías y el rastreo son simulados (tres paqueterías de demostración, números `SIM-`). Las tarifas y guías reales necesitarían contrato y API de una paquetería.
* **Reingreso al inventario por devoluciones:** es una acción explícita del vendedor o administrador (no automática, porque el artículo puede llegar dañado). Cancelar un envío antes de que salga sí repone existencias automáticamente.
* **Los tiempos de respuesta de moderación** son una decisión de política, no de código.
* **Pruebas de extremo a extremo en CI.** Las unitarias y las SQL de `supabase/tests` (sobre una base desechable) corren en cada pull request; las de Playwright solo cuando el repositorio tiene las variables `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## 🎨 Diseño

Diseño editorial, solo en modo claro y con la tipografía Inter: blanco, tinta, líneas finas y esquinas rectas. La portada y las categorías muestran los productos en un carrusel 3D. Los colores viven como variables en `src/app/globals.css`:

| Uso | Color |
| --- | --- |
| Texto, botones y pie de página | Tinta `#151413` |
| Texto secundario | Gris `#66625c` |
| Superficies suaves | Hueso `#f6f5f3` y `#f1efec` |
| Fondo | Blanco |

## 🌿 Ramas

| Rama | Uso |
| --- | --- |
| `main` | Rama principal y por defecto; es la que se publica. |
| `development` | Rama de integración usada en etapas anteriores; hoy va por detrás de `main`. |

Cada cambio se hace en una rama propia y entra a `main` mediante un pull request, con las verificaciones de CI.

## 🛠 Tecnologías

* **Framework:** Next.js 16 (App Router), React 19
* **Lenguaje:** TypeScript
* **Estilos:** Tailwind CSS v4, shadcn/ui (primitivas de Base UI)
* **Backend:** Supabase (Postgres, Auth, Storage, Row Level Security)
* **Pagos:** Stripe (modo de prueba, con candado)
* **Estado y datos:** Zustand, TanStack Query
* **Idiomas:** next-intl (`/es`, `/en`)
* **Alojamiento:** Vercel + Supabase

> Next.js 16 renombra `middleware.ts` a `src/proxy.ts`. `AGENTS.md` remite a la documentación incluida en `node_modules/next/dist/docs/` antes de escribir código del framework.

## 🚀 Instalación y configuración

Necesitas Node.js 20 o superior y un proyecto de Supabase.

1. **Clonar e instalar**
   ```bash
   git clone https://github.com/jp-software-dev/omnara-ecommerce.git
   cd omnara-ecommerce
   npm install
   ```

2. **Crear `.env.local`** en la raíz del proyecto (git lo ignora):
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   STRIPE_SECRET_KEY=
   STRIPE_WEBHOOK_SECRET=
   # Opcionales: sus funciones quedan inactivas hasta que las definas
   RESEND_API_KEY=
   EMAIL_FROM=
   CRON_SECRET=
   NEXT_PUBLIC_SITE_URL=
   ```

   | Variable | Para qué se necesita |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Todo lo que lee o escribe datos |
   | `SUPABASE_SERVICE_ROLE_KEY` | Validación de códigos, más vendidos, webhook de Stripe y confirmación de pedido. **Solo servidor: nunca la expongas al navegador.** |
   | `STRIPE_SECRET_KEY` | Pago con Stripe. Debe ser de prueba (`sk_test_…`) o la app no inicia Stripe. **Déjala vacía para usar el pago simulado** (ver *Modo demo*). |
   | `STRIPE_WEBHOOK_SECRET` | Verificar las firmas del webhook para poder crear pedidos |
   | `RESEND_API_KEY`, `EMAIL_FROM` | Envío de correos. Sin ellas se encolan y `/admin/correos` lo indica. |
   | `CRON_SECRET` | Protege `/api/cron/send-emails`, una red de seguridad que reenvía los correos encolados. |
   | `NEXT_PUBLIC_SITE_URL` | URL base de los enlaces dentro de los correos. |
   | *Contraseñas filtradas* | Lo resuelve la app: el registro y el restablecimiento consultan la API de rangos de Have I Been Pwned enviando solo los primeros 5 caracteres del hash SHA-1 (k-anonimato; si el servicio cae, deja continuar). La opción del panel de Supabase es opcional además de esto. |

3. **Reenviar los webhooks de Stripe** durante el desarrollo (Stripe CLI) y copiar el secreto que muestra en `STRIPE_WEBHOOK_SECRET`:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

4. **Iniciar el servidor de desarrollo**
   ```bash
   npm run dev
   ```
   Abre `http://localhost:3000` (redirige a `/es`).

5. **Crear el primer administrador.** Regístrate en `/es/signup`, confirma el correo y cambia el rol de la cuenta en el editor SQL de Supabase:
   ```sql
   update public.profiles set role = 'admin' where id = '<tu-id-de-usuario>';
   ```

6. **Dar de alta un vendedor.** Pide al estudiante que se registre y en `/admin/negocios` elígelo como dueño y llena los datos del negocio. Su cuenta pasa a vendedor automáticamente y puede administrar productos en `/admin/productos`.

### El ciclo del pedido: envío, rastreo y cierre

Cada pedido se divide en **envíos, uno por vendedor** (los productos sin vendedor son de Omnara y también tienen envío). Un envío avanza por `confirmado → en preparación → enviado → en tránsito → llegó a tu estado → en reparto → entregado → completado`, con un calendario en tiempo real:

* **Tiempos** (editables en `/admin/calendario`): preparación 2 h después del pago; envío **exactamente 24 h después del pago** (la promesa); luego 6 h, 36 h, 12 h y 6 h. Los pasos de la paquetería solo ocurren **de lunes a sábado, de 08:00 a 20:00 (America/Mexico_City) y no en días festivos de México** (están cargados 2026-2028).
* **Quién lo mueve:** una tarea de `pg_cron` (`omnara-advance-shipments`, cada 5 minutos) aplica los pasos vencidos, y abrir un pedido también los aplica. Cada paso se registra como evento de solo inserción con la hora en que correspondía.
* **El cliente lo cierra.** El pedido queda `completado` solo cuando el cliente confirma *«Ya lo recibí»* (desde el pedido o, si es invitado, desde el enlace con el token secreto). Nunca se cierra solo; se envían recordatorios a los 2 y 7 días.
* **Qué habilita la entrega:** reseñas (compra verificada), la ventana de devolución de 30 días (contada desde la entrega) y el pago simulado al vendedor.
* **Cancelar antes del envío.** El cliente puede cancelar mientras está confirmado o en preparación: los artículos regresan al inventario, el reembolso es simulado (el envío solo si se cancela todo el pedido) y se devuelve el uso de la promoción.
* **Operación (`/admin/envios`):** pausar o reanudar, forzar el siguiente paso y registrar incidencias (retraso, intento fallido, paquete dañado). Un retraso *suma* horas al siguiente paso y recorre todo lo posterior; el cliente recibe un correo y el rastreo muestra un aviso. Los vendedores marcan *en preparación* desde el pedido.
* **Correos** en cada hito (preparación, llegada a tu estado, reparto y entrega), recordatorios, incidencias, cancelación y un comprobante de compra en PDF; se avisa al vendedor cuando el cliente confirma.
* **El envío se cobra por paquete:** cada vendedor (y Omnara por lo suyo) envía su paquete y cobra la tarifa fija salvo que *su* parte del carrito alcance el monto de envío gratis; el pago indica cuántos paquetes hay.
* **Avisos dentro del sitio:** una campana en el encabezado lista los hitos de pedidos para compradores y las ventas nuevas para vendedores, con contador de no leídos y dos interruptores. Los crea un disparador de la base y solo los lee su dueño; los invitados reciben únicamente correos.
* **Las entregas son solo dentro de México** (lo aplican una restricción de la dirección y un disparador del pedido).
* **Reportes:** `/admin/cumplimiento` (embudo de envío a reseña, tiempos de preparación y tránsito, puntualidad, devoluciones por motivo, tabla por vendedor y comisión) con descarga CSV; cada vendedor ve los suyos.

### Modo demo: pagos, dispersiones y paqueterías simulados

Omnara es una demostración, así que se puede probar de principio a fin sin cuentas de pago:

* **Pago simulado.** Sin `STRIPE_SECRET_KEY` y con `app_settings.demo_payments_enabled = true`, el pago muestra un aviso de *Pago simulado* y un formulario de dirección, y crea un pedido de ejemplo (`DEMO-XXXXXXXX`) con `place_demo_order`. Precios, envío, códigos y existencias se recalculan en la base; los invitados reciben un enlace con un token imposible de adivinar; hay un máximo de 5 pedidos de demo por comprador y 60 en total por hora. Aprobar una devolución de estos pedidos registra un reembolso simulado. Para apagarlo: `update public.app_settings set demo_payments_enabled = false;`. Al configurar una clave de Stripe, el pago vuelve a Stripe.
* **Comisión y pagos.** Omnara retiene el 3 % (`app_settings.commission_bps = 300`) de cada artículo enviado. `/admin/pagos` muestra lo que se debe a cada vendedor y permite registrar un pago **simulado** (un asiento contable; se retienen los artículos con devolución abierta o reembolsada y ninguno se paga dos veces). Los vendedores ven su saldo e historial en la misma página.
* **Paqueterías simuladas.** Los vendedores eligen una paquetería de demostración (Omnara Express, DemoPaq, EcoEnvíos) y generan una guía `SIM-`; la página del pedido muestra un historial de rastreo que avanza con el tiempo.
* **Mismo artículo entre negocios.** Cada categoría tiene el atributo *Código de modelo*; los productos con el mismo código de otros negocios aparecen primero en «El mismo artículo en otros negocios».
* **Fotos en disputas.** Comprador, vendedor y administrador pueden adjuntar JPG, PNG o WebP (hasta 3 MB) a un mensaje de devolución; el bucket es privado y las fotos se muestran con URL firmadas.
* **Comprobaciones de la base.** `supabase/tests/database_checks.sql` vuelve a ejecutar las reglas dentro de una transacción que siempre se revierte.

### Configurar los correos (Resend)

Los correos de pedidos, envíos, devoluciones y solicitudes se envían con [Resend](https://resend.com). Mientras no esté configurado, la app funciona normal: los correos se encolan y `/admin/correos` indica que no se están enviando.

1. Crea una cuenta gratuita en resend.com.
2. **API Keys → Create API Key** con permiso *Sending access*. Cópiala de inmediato (solo se muestra una vez). Esa es `RESEND_API_KEY`.
3. Elige el remitente, `EMAIL_FROM`:
   * **Para probar rápido:** `Omnara <onboarding@resend.dev>`. El remitente de prueba compartido normalmente solo entrega al correo de tu propia cuenta de Resend.
   * **Para escribir a clientes reales:** en **Domains → Add Domain** agrega un dominio tuyo, crea los registros DNS que muestra Resend (SPF y DKIM), espera a que diga *Verified* y usa una dirección de ese dominio, por ejemplo `Omnara <pedidos@tudominio.com>`.
4. Pon las variables en dos lugares: `.env.local` (para probar en local) y **Vercel → tu proyecto → Settings → Environment Variables** en Production y Preview, y vuelve a desplegar. Opcionales pero útiles: `NEXT_PUBLIC_SITE_URL` (la dirección del sitio, para los enlaces de los correos) y `CRON_SECRET` (una cadena larga y aleatoria, por ejemplo de `openssl rand -hex 32`).
5. Compruébalo: entra como administrador y abre **Correos**: debe decir que el correo está configurado. Haz un pedido de prueba (o pulsa *Enviar correos pendientes ahora*) y observa cómo pasan de *Pendientes* a *Enviados*. Si alguno falla, su error aparece al lado.

El plan gratuito de Resend tiene límites de envío y el remitente de prueba no es para producción, así que verifica tu propio dominio antes de usarlo de verdad.

**Datos de ejemplo:** `supabase/seed/sample_orders.sql` crea 7 pedidos de invitado, uno en cada estado (confirmado, en preparación, enviado, en reparto, entregado, cerrado y calificado, cancelado), mediante las funciones reales. Cada producto activo tiene un código `modelo` (migración `…22`; códigos internos `OMN-…`, no de fabricante).

### Envío programado de correos

Los correos los encolan disparadores de la base y se envían justo después de la acción que los causó. Los que no pueden salir en ese momento (caída del proveedor, reintento, **recordatorios** creados por el programador) los recoge una tarea de `pg_cron`, `omnara-send-emails`, que corre cada 5 minutos y, solo si hay pendientes, llama a la ruta `/api/cron/send-emails`.

La tarea se autentica con un secreto compartido y **no hace nada hasta que exista**, así que es seguro dejarla instalada. Para activarla:

1. Genera un valor largo y aleatorio (`openssl rand -hex 32`), defínelo como `CRON_SECRET` en el entorno de la app (Vercel → Settings → Environment Variables) y vuelve a desplegar.
2. Guarda el **mismo valor** en Supabase Vault con el nombre `omnara_cron_secret`:
   ```sql
   select vault.create_secret('<el mismo valor>', 'omnara_cron_secret');
   ```
3. Abre **Correos** como administrador: *Envío programado* debe indicar que está activo. Los correos fallidos (5 intentos) quedan como *fallidos* y se pueden volver a encolar con **Reintentar**.

Para enviar siguen haciendo falta `RESEND_API_KEY`, `EMAIL_FROM` y `SUPABASE_SERVICE_ROLE_KEY` (ver arriba).

### Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo (Turbopack) |
| `npm run build` | Compilación de producción |
| `npm run start` | Sirve la compilación de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Revisión de tipos de TypeScript |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run e2e` | Pruebas de extremo a extremo (Playwright con el Chrome instalado): humo, accesibilidad con axe en las páginas públicas, carrito guardado y acceso de los tres roles (cliente, vendedor y administrador: entrada, zonas por rol, salida y contraseña incorrecta). Nunca hacen un pedido. En CI corren solo si el repositorio tiene las variables de Supabase. Las de carrito y acceso usan las cuentas de `.env.test-accounts` (archivo local ignorado por git) y se omiten si falta o si el servidor no es local |

> **Base de datos:** el esquema completo está versionado como SQL en `supabase/migrations` (tablas originales, RLS, políticas y cada cambio posterior); aplica los archivos en orden de nombre sobre un proyecto de Supabase vacío. No se incluyen los datos del catálogo de demostración ni las migraciones de las otras apps que comparten este proyecto de Supabase (ver `supabase/migrations/README.md`).

### Base de datos: migraciones, tipos, comprobaciones y datos de ejemplo

* **Aplica las migraciones en orden de nombre** (`supabase/migrations/`, editor SQL o Supabase CLI). Las de Nexo (`20261128…`) son aditivas e idempotentes (`if not exists`, `create or replace`): nunca borran datos, así que ejecutarlas dos veces es seguro. Revisa la lista de *migrations* del proyecto antes de aplicar.
* **Regenera `src/lib/supabase/types.ts`** después de cualquier cambio de esquema (cambia `<project-ref>` por el id del proyecto):
  ```bash
  npx supabase gen types typescript --project-id <project-ref> --schema public > src/lib/supabase/types.ts
  ```
* **Ejecuta las comprobaciones** con `supabase/tests/database_checks.sql`: pega el archivo completo en el editor SQL (o `psql -f`). Todo corre en una transacción que **siempre se revierte**, no queda nada y el último aviso debe decir `ALL CHECKS PASSED`. Requiere al menos un perfil de administrador.
* **Catálogo de ejemplo opcional para las pantallas de Nexo:** `supabase/seed/nexo_sample_catalog.sql` llena lemas, ciudades y estados vacíos, **marca las tiendas como verificadas con datos de ejemplo**, convierte un producto en usado y agrega precio de referencia a dos. No es una migración y nunca se ejecuta sola; hazlo a mano solo en una base de demostración.
* **Pruebas:** `npm test` (unitarias), `npm run e2e` (navegador, requiere las variables del servidor de desarrollo) y las comprobaciones anteriores.

## 🗂 Documentación del proyecto por etapa

La materia asocia cada etapa del ciclo de vida del software con un documento. Para Omnara:

El conjunto completo e indexado (informe general, planteamiento del problema, casos de uso, requisitos, arquitectura, modelo de datos, API, despliegue, pruebas, guía de interfaz, historial del proyecto y manual de usuario) está en [`docs/README.md`](docs/README.md).

| Etapa | Documento | Dónde |
| --- | --- | --- |
| Necesidad y requisitos | Alcance funcional | *Funciones* en este README y `docs/DOCUMENTACION_FUNCIONAL` |
| Diseño | Arquitectura y modelo de datos | *Tecnologías* arriba; esquema en Supabase |
| Desarrollo | Documentación técnica | `docs/DOCUMENTACION_TECNICA`; comentarios donde el motivo no es obvio; `AGENTS.md` |
| Pruebas | Resultados e incidencias | Pruebas unitarias (`npm test`), verificación de CI en cada pull request y el plan de pruebas de cada uno |
| Implementación | Manual de instalación | *Instalación y configuración* arriba |
| Mantenimiento | Registro de cambios | Historial de Git y pull requests integrados |
