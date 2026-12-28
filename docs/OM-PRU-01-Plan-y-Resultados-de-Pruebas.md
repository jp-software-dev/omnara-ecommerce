# OMNARA

### Plan y resultados de pruebas · Versión 1.2

| Responsable elaboración | Responsable aprobación | Fecha | Versión |
| --- | --- | --- | --- |
| Juan Pablo Mercado | NA (No aplica) | 27/12/2026 | 1.2 |

## 1. Estrategia

| Nivel | Herramienta | Qué cubre | Cuándo corre |
| --- | --- | --- | --- |
| Análisis estático | ESLint (`npm run lint`) y TypeScript (`npm run typecheck`) | Estilo y tipos | CI en cada *pull request* y en `main`/`development` |
| Unitarias | Vitest (`npm test`) | Lógica pura de `src/lib` y `src/stores` | CI |
| Reglas de base de datos | `supabase/tests/*.sql` | RLS, funciones, disparadores y reglas de dinero, envío y seguridad | CI, sobre una base desechable creada desde las migraciones |
| Cadena de suministro | `npm audit`, *lockfile-lint*, gitleaks, SBOM | Vulnerabilidades, origen de paquetes y secretos | CI |
| Extremo a extremo | Playwright (`npm run e2e`) | Humo de páginas públicas, carrito y accesibilidad | A mano; en CI si están las variables de Supabase |
| Accesibilidad | axe-core sobre Playwright | WCAG 2.1 AA en las páginas públicas | Junto con las e2e |

## 2. Resultados de las pruebas unitarias

Ejecución del 27/12/2026: **30 archivos, 210 pruebas, todas pasan**.

| Archivo | Pruebas | Qué verifica |
| --- | ---: | --- |
| `email-templates.test.ts` | 27 | Plantillas de correo en ES/EN, con escape de HTML |
| `validation.test.ts` | 23 | Esquemas zod (productos, negocios, cupones, direcciones, solicitud de vendedor por pasos…) |
| `shipping.test.ts` | 14 | Envío por paquete, guías simuladas e historial |
| `ticket-pdf.test.ts` | 11 | Escritor de PDF sin dependencias |
| `returns.test.ts` | 11 | Reglas y cálculo de devoluciones |
| `fulfillment-report.test.ts` | 9 | Lectura del informe y CSV |
| `money.test.ts` | 7 | Conversión y formato de moneda |
| `email-ticket-core.test.ts` | 6 | Ticket del correo con base falsa |
| `order-groups.test.ts` | 6 | Agrupación de pedidos por estado |
| `cart-merge.test.ts` | 6 | Fusión del carrito de invitado con el guardado |
| `delivery-estimate.test.ts` | 5 | Ventana de entrega con horario y festivos |
| `calendar-config.test.ts` | 5 | Validación del calendario |
| `cart-prices.test.ts` | 5 | Aviso de cambios del carrito |
| `pwned.test.ts` | 4 | Revisión k-anónima de contraseñas |
| `payout-hold.test.ts` | 4 | Qué partidas se retienen |
| `model-code.test.ts` | 4 | Códigos de modelo |
| `email-labels.test.ts` | 4 | Etiquetas de correo |
| `finance.test.ts` | 4 | Cálculos de finanzas del panel |
| `wishlist-store.test.ts` | 4 | Favoritos |
| `messages.test.ts` | 3 | `es.json` y `en.json` son JSON válido y comparten las mismas claves |
| `stripe-metadata.test.ts` | 8 | Lectura de los metadatos de la sesión de Stripe |
| `numeric-input.test.ts` | 8 | Campos numéricos (código postal, teléfono, importes) |
| `site-origin.test.ts` | 7 | Direcciones permitidas para regresar del pago |
| `catalog-filter.test.ts` | 5 | Filtros del catálogo |
| `auth-errors.test.ts` | 5 | Mensajes de error de acceso |
| `search-match.test.ts` | 4 | Búsqueda sin acentos y con un error de dedo |
| `website-url.test.ts` | 4 | Sitio web de la tienda |
| `client-id.test.ts` | 3 | Identificador del visitante para el límite de peticiones |
| `seo.test.ts` | 2 | URL por idioma y datos estructurados |
| `second-factor.test.ts` | 2 | Cuándo se pide el segundo factor |

## 3. Pruebas de extremo a extremo (35)

Ejecución local del 27/12/2026: las 35 pasan.

| Archivo | Prueba |
| --- | --- |
| `smoke.spec.ts` | La portada carga en español e inglés |
| `smoke.spec.ts` | Un producto se agrega a la bolsa y aparece en ella |
| `smoke.spec.ts` | Una bolsa desactualizada se marca y un botón la corrige |
| `smoke.spec.ts` | Las áreas privadas mandan al visitante a iniciar sesión |
| `smoke.spec.ts` | La ruta de correos rechaza llamadas sin el secreto |
| `smoke.spec.ts` | Las páginas públicas de negocios cargan |
| `smoke.spec.ts` | El catálogo y sus filtros listan productos |
| `smoke.spec.ts` | Las páginas salen con las cabeceras de aislamiento |
| `a11y.spec.ts` | Escaneo axe-core (WCAG 2.1 AA) de las páginas públicas (19 pruebas) |
| `auth.spec.ts` | Cada rol inicia sesión, ve sus áreas y cierra sesión; una contraseña incorrecta muestra error (4 pruebas) |
| `numeric-fields.spec.ts` | Los campos de código postal, teléfono y precio solo aceptan números (2 pruebas) |
| `vendor-access.spec.ts` | El vendedor usa sus pantallas de negocio, productos e inventario |
| `cart-sync.spec.ts` | El carrito guardado: inicia sesión con la cuenta de prueba del cliente (`.env.test-accounts`, archivo local ignorado por git) y se omite si falta |

Todas leen o usan cuentas de prueba: **nunca crean pedidos**.

## 4. Reglas de base de datos (`supabase/tests`)

La CI ejecuta todos los archivos sobre una base desechable:

| Archivo | Qué verifica |
| --- | --- |
| `database_checks.sql` | Reglas generales (detalle abajo) |
| `checkout_quote_checks.sql` | Cotización y pedido de Stripe |
| `stripe_webhook_checks.sql` | Pedido atómico e idempotente |
| `order_secrets_checks.sql` | Columnas ocultas del pedido |
| `function_hardening_checks.sql` | Permisos y `search_path` de funciones |
| `product_featured_checks.sql` | Solo el administrador destaca |
| `rate_limit_checks.sql` | Límite por visitante y cierre del acceso directo |
| `second_factor_checks.sql` | Segundo factor en la base |
| `wishlist_alert_checks.sql` | Avisos de favoritos |

`database_checks.sql` son ~1,190 líneas que se pegan completas en el editor SQL (o `psql -f`) y corren en una transacción que siempre se revierte. Cubren, entre otras cosas: adjuntos y pagos, envíos y eventos, calendario y motor con reloj simulado, operaciones, cancelación y envío solo a México, analítica, calificaciones, cupón en reembolso total, envío por paquete, notificaciones y permisos, y las reglas de Nexo (disparador de verificación, seguimiento de tiendas, calificaciones, restricciones, envío por tienda y totales por envío, cupones de tienda y RLS del carrito). Los pedidos de las secciones de compra se hacen como **invitado** para no darle al administrador que corre el script permisos que un invitado no tiene. El resultado esperado es el aviso `ALL CHECKS PASSED`.

## 5. Casos de prueba manuales sugeridos (humo funcional)

| ID | Caso | Resultado esperado |
| --- | --- | --- |
| M-01 | Comprar como invitado con la tarjeta `4242…` (o con el pago simulado) | Pedido confirmado, correo en cola, un envío por tienda |
| M-02 | Carrito con dos tiendas | Un solo pago, dos paquetes, envío calculado por tienda |
| M-03 | Agregar al carrito sin sesión, iniciar sesión en otro navegador | El carrito aparece fusionado y sin pasar del stock |
| M-04 | Cupón de tienda | Solo descuenta el subtotal de esa tienda |
| M-05 | Cancelar un envío en `preparing` | Existencias devueltas y uso del cupón devuelto |
| M-06 | Confirmar entrega y reseñar | Aparece la insignia «compra verificada» |
| M-07 | Devolución: solicitar → rechazar → escalar → resolver → reembolsar | Estados en orden; el envío no se reembolsa |
| M-08 | Solicitud de vendedor en tres pasos → aprobar | Tienda creada con tipo, ciudad y estado; el usuario pasa a vendedor |
| M-09 | Un vendedor intenta abrir `/admin/usuarios` | Es redirigido |
| M-10 | Webhook de Stripe con firma inválida | `400`, sin pedido |

## 6. Rendimiento medido

Lighthouse móvil en producción, antes y después de cargar Supabase solo cuando hace falta y de no precargar la fuente monoespaciada (26/12/2026):

| Medida | Antes | Después |
| --- | --- | --- |
| LCP inicio | 3.6 s | 3.0 s |
| LCP producto | 3.7 s | 3.1 s |
| Puntuación de rendimiento | 76–80 | 83–87 |
| JavaScript descargado | ~350 KB | ~280 KB |

El objetivo de LCP menor a 2.5 s todavía no se cumple.

## 7. Límites conocidos de la cobertura

- No hay pruebas e2e de compra completa.
- Las e2e no corren en CI hasta configurar las variables de Supabase del repositorio; las que usan sesión necesitan cuentas de prueba locales.
- El segundo factor no se ha probado con un teléfono real.
- No se miden porcentajes de cobertura de código.
- El webhook y la cotización de Stripe tienen pruebas unitarias y SQL, pero no se han probado contra Stripe (ver OM-ERS-01, NI-09).

## Verificación del 27/12/2026 (rediseño 3D, rendimiento y QA)

- 210 pruebas unitarias y 35 de extremo a extremo en local: todas pasan.
- Celular de 360 px con red y procesador limitados: LCP de inicio 4.9 s, categoría 2.9 s y producto 1.1 s (con recursos en caché). Es una medición de laboratorio.
- QA como visitante en el sitio publicado. Corregido en el PR 160: fecha de entrega al abrir el checkout, página 404, galería en inglés y comparador.
- No se probó una compra completa.
- Pendiente: datos de ejemplo (Ofertas y Segunda mano vacías, algunas fotos o descripciones que no corresponden), pruebas con sesión en producción y en teléfonos físicos.
