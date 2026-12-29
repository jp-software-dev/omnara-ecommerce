# OMNARA

### Plan y resultados de pruebas · Versión 1.3

| Responsable elaboración | Responsable aprobación | Fecha | Versión |
| --- | --- | --- | --- |
| Juan Pablo Mercado | NA (No aplica) | 28/12/2026 | 1.3 |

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

## 7. Verificación del 27/12/2026 (rediseño 3D y rendimiento)

Sobre la compilación de producción en local:

- 210 pruebas unitarias y 35 de extremo a extremo: todas pasan.
- Recorrido en navegador: agregar al carrito, cambiar cantidad y quitar; comparar dos productos y descartar; búsqueda, filtros y página 2; cambio de idioma; guardar y quitar un favorito con sesión; giro automático del carrusel con animaciones apagadas. Todo correcto y sin errores de consola.
- Celular de 360 px con red limitada (1.6 Mbps) y procesador 4 veces más lento: LCP de inicio 4.9 s, categoría 2.9 s y producto 1.1 s (este último con recursos ya en caché). Es una medición de laboratorio, no comparable con la de Lighthouse de la sección 6.
- Corregido: desplazamiento horizontal en celular en el encabezado y en la ficha de producto.

No se probó una compra completa.

### QA en el sitio publicado (27/12/2026)

Recorrido como visitante en Chrome. Errores encontrados y corregidos ([PR 160](https://github.com/jp-software-dev/omnara-ecommerce/pull/160)):

| Error | Corrección |
| --- | --- |
| Al abrir o recargar el checkout no aparecía la fecha de entrega | Vuelve a consultar cuando el carrito termina de cargar |
| La página 404 salía negra, en inglés y sin menú | Página propia en los dos idiomas |
| Textos en español en la galería en inglés | Traducidos |
| `/comparar` ignoraba la selección guardada y la barra tapaba contenido | Carga la selección; la barra se oculta en carrito, checkout y comparación |

Los datos de ejemplo (Ofertas, Segunda mano, fotos y descripciones) se corrigieron el 28/12/2026. Siguen pendientes las pruebas con sesión en producción y en teléfonos físicos.

## 8. Límites conocidos de la cobertura

- No hay pruebas e2e de compra completa (la del 28/12 se hizo con un guion aparte).
- Las e2e no corren en CI hasta configurar las variables de Supabase del repositorio; las que usan sesión necesitan cuentas de prueba locales.
- El segundo factor no se ha probado con un teléfono real.
- No se miden porcentajes de cobertura de código.
- El pago con Stripe tiene pruebas SQL, pero no se ha ejercitado contra Stripe en modo de prueba (ver OM-ERS-01, NI-09).

## 9. Verificación del 28/12/2026 (celular, compra y diseño adaptable)

Los cambios de código de esta sección se **publicaron el 28/12/2026** ([PR 164](https://github.com/jp-software-dev/omnara-ecommerce/pull/164)). Después de publicar se repitió la compra simulada en producción (sin aviso `NEXT_REDIRECT` y con la confirmación ajustada a 390 px) y se revisaron inicio, categoría, ficha, búsqueda y carrito en celular, tablet y computadora.

### Velocidad en celular

Playwright a 390 px, procesador 4 veces más lento y red de 1.6 Mbps con 150 ms, mediana de 5 cargas, compilación de producción en local:

| Página | LCP antes | LCP después | Bloqueo antes | Bloqueo después | CLS |
| --- | --- | --- | --- | --- | --- |
| Inicio | 4.2 s | 2.1 s | 1.08 s | 1.06 s | 0 |
| Categoría Ropa | 4.3 s | 1.8 s | 1.04 s | 1.05 s | 0 |

La foto principal se pinta antes; el tiempo de bloqueo (JavaScript y estilos) **no mejoró**. Lighthouse móvil en producción antes del cambio: inicio 77 (LCP 3.5 s), producto 81 (3.3 s), categoría 71 (3.9 s), búsqueda 81 (3.2 s).

Lighthouse móvil en producción **después** de publicar, mediana de 3 corridas: inicio 85 (LCP 3.1 s, bloqueo 0.37 s) y categoría 78 (LCP 3.7 s, bloqueo 0.42 s). La mejora real es menor que la de laboratorio y el LCP **sigue por encima de 2.5 s**.

### Compra de principio a fin (sitio publicado)

Pedido simulado como invitado desde un tamaño de celular: ficha, carrito, dirección, revisión, confirmación y comprobante en PDF. En la base quedó pagado, con un artículo y un envío confirmado. Encontró tres errores, corregidos en la rama:

| Error | Corrección |
| --- | --- |
| Aparecía el aviso `NEXT_REDIRECT` al pagar | La redirección ya no se trata como fallo |
| La confirmación se desbordaba en celular | La cuadrícula y los estados del pedido se ajustan al ancho |
| El comprobante mostraba la fecha del día siguiente | La fecha usa la hora de México |

El arreglo del desborde se comprobó aplicándolo sobre la página publicada (360 y 390 px). En local no se puede abrir una confirmación porque falta la clave de servicio.

### Diseño adaptable (compilación local)

Recorrido de las páginas públicas en 360×740, 390×844, 768×1024, 1024×768, 1440×900 y 1920×1080 (inglés en 360 y 1440): sin desbordes, imágenes rotas ni errores de consola. En tablet el menú secundario se partía en dos líneas y se corrigió.

### Pruebas automáticas

`lint`, `typecheck`, 210 unitarias y compilación: pasan. Extremo a extremo: 33 de 35 pasaron en la primera corrida; las 2 restantes (inicio de sesión de cliente y pantallas del vendedor, una por tiempo de espera) pasaron al repetir sus archivos.
