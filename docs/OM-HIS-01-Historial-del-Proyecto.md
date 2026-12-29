# OMNARA

### Historial del proyecto · Versión 1.3

| Responsable elaboración | Responsable aprobación | Fecha | Versión |
| --- | --- | --- | --- |
| Juan Pablo Mercado | NA (No aplica) | 28/12/2026 | 1.3 |

Resumen de cómo creció el proyecto. Fuente: historial de git (568 *commits* en `main` entre el 05/08/2026 y el 28/12/2026) y los documentos existentes. El trabajo se llevó con ramas (`main`, `development` y ramas por funcionalidad) y *pull requests* en GitHub.

## 1. Línea de tiempo

| Periodo | Hito |
| --- | --- |
| Agosto 2026 (57 *commits*) | Proyecto Next.js, esquema base en Supabase, RLS, catálogo con atributos por categoría, formulario de producto por categoría, filtros y orden, carrito, checkout con Stripe (modo de prueba), webhook, panel de administración y vendedor |
| Septiembre – octubre 2026 | Tabla `businesses` y primeras pantallas de negocios (pocos cambios) |
| Noviembre 2026, primera parte (10–12) | Mercado multivendedor: subida de imágenes por vendedor, envío por vendedor, reseñas verificadas, solicitudes de vendedor, devoluciones y disputas con reembolso por Stripe, moderación, calificación de tiendas, preguntas y respuestas, notificaciones por correo (Resend), direcciones guardadas, límites del contacto, bitácora de administradores, solicitudes de datos, reposición por devolución |
| Noviembre 2026, modo demostración (13) | Pago simulado (`place_demo_order`), comisión y liquidaciones simuladas, adjuntos en devoluciones, paqueterías simuladas |
| Noviembre 2026, ciclo del pedido (14–18) | Envíos por tienda con historial de solo agregar, calendario y festivos, motor de avance con `pg_cron`, ciclo de entrega con cierre por el cliente, operaciones del administrador, cancelación, envío solo a México, analítica de cumplimiento, calificación del envío, notificaciones dentro del sitio, códigos de modelo, ticket y PDF |
| Noviembre 2026, rendimiento y calidad | Caché de lecturas públicas, páginas de error, pedidos agrupados por estado, CI con lint, tipos y pruebas, pruebas e2e y de accesibilidad |
| 28–30 nov 2026 · Nexo (diseño y catálogo) | Rediseño «Nexo» de las pantallas públicas y del panel; condición nuevo/segunda mano y precio anterior; tienda con lema, tipo (profesional o particular), verificación, ciudad y tienda oficial; seguir tiendas; políticas de envío y devolución por tienda; alta y liquidaciones |
| Diciembre 2026 · Nexo (operación) | Finanzas reales en los paneles; totales por envío (paquete); envío cobrado por tienda con fecha estimada de entrega; solicitud de vendedor en tres pasos; cupones por tienda con su panel; carrito guardado en la base de datos con fusión del carrito de invitado; textos de varias pantallas movidos a `messages/*.json`; pruebas nuevas de base de datos y de carrito |
| Diciembre 2026 · Seguridad | Protección de roles y productos destacados, columnas secretas del pedido, webhook de Stripe atómico, cotización en la base (envío y cupones por tienda también en Stripe), límite de peticiones, segundo factor opcional, cierre de otras sesiones al restablecer, cabeceras de aislamiento y revisión de dependencias y secretos en CI |
| Diciembre 2026 · Navegación y experiencia | Mapa del sitio y metadatos, búsqueda tolerante y filtros con conteo, sitio instalable, avisos de favoritos, sitio web en la tienda, mejoras de rendimiento |
| 27 dic 2026 · Rediseño 3D | Carrusel 3D en portada y categorías, inclinación 3D, paleta editorial clara y esquinas rectas ([PR 158](https://github.com/jp-software-dev/omnara-ecommerce/pull/158)) |
| 27 dic 2026 · Rendimiento y textos | Carrusel automático, esqueletos, paginación, favoritos optimistas, límite de espera, trazas, Speed Insights, índices, pie de página y títulos por idioma ([PR 159](https://github.com/jp-software-dev/omnara-ecommerce/pull/159)) |
| 27 dic 2026 · Correcciones de QA | Fecha de entrega al abrir el checkout, página 404 propia, galería en inglés, comparador con la selección guardada, títulos de pestaña y textos «proyecto de demostración» ([PR 160](https://github.com/jp-software-dev/omnara-ecommerce/pull/160)) |
| 27–28 dic 2026 · Documentación y repositorio | README, documentos y ficha del repositorio al día; limpieza de ramas (quedan `main` y `development`) ([PR 161](https://github.com/jp-software-dev/omnara-ecommerce/pull/161)) |
| 28 dic 2026 · Catálogo de ejemplo | 4 ofertas y 2 artículos de segunda mano para que esas secciones no salgan vacías, y fotos que sí corresponden a cada producto ([PR 162](https://github.com/jp-software-dev/omnara-ecommerce/pull/162) y [PR 163](https://github.com/jp-software-dev/omnara-ecommerce/pull/163)) |
| 28 dic 2026 · Celular y compra | La foto principal del carrusel se pinta antes en celular; la confirmación ya no muestra el aviso `NEXT_REDIRECT` ni se desborda; comprobante con la fecha de México; menú en una línea en tablet ([PR 164](https://github.com/jp-software-dev/omnara-ecommerce/pull/164)) |

## 2. Decisiones relevantes

| Fecha aprox. | Decisión | Motivo |
| --- | --- | --- |
| Ago 2026 | RLS en todas las tablas; el cliente nunca decide precio, stock ni descuento | Seguridad y una sola fuente de verdad |
| Nov 2026 | Bloquear el cliente de Stripe a claves de prueba | Proyecto educativo: nunca un cobro real |
| Nov 2026 | Modo demostración con pedidos simulados | Probar el flujo completo sin cuentas externas |
| Nov 2026 | Un envío por tienda y eventos de solo agregar | Seguimiento por paquete y trazabilidad |
| Nov 2026 | La entrega la confirma el cliente | El pedido no se cierra solo; condiciona reseñas, devoluciones y liquidación |
| Nov 2026 | Funciones `SECURITY DEFINER` para escrituras sensibles | Las reglas viven una sola vez, en la base |
| Nov 2026 | Migraciones Nexo aditivas e idempotentes | Se pueden reejecutar sin perder datos |
| Dic 2026 | Carrito guardado con `save_my_cart` (*security invoker*) | Entre dispositivos, sin saltarse RLS |
| Dic 2026 | Mover textos de interfaz a archivos de mensajes por secciones | Completar el inglés sin duplicar lógica por pantalla |
| Dic 2026 | El checkout solo se pide a través del servidor | Aplicar el límite por visitante sin que se pueda saltar desde el navegador |
| Dic 2026 | Segundo factor opcional, no obligatorio | No bloquear a las cuentas de demostración |
| Dic 2026 | Sitio instalable sin *service worker* | No servir precios ni existencias desactualizados |

## 3. Cambios de alcance respecto al borrador del 06/12/2026

El borrador en PDF (`Omnara — Documentación del proyecto de tienda en línea`, versión 1.0, secciones 1 a 5) listaba como «no incluido» o «pendiente» cosas que el código ya resuelve. Esta documentación las actualiza:

| El borrador decía | Estado real al 07/12/2026 |
| --- | --- |
| «Costo de envío distinto por tienda: no, tarifa general» | **Incluido** en la ruta de demostración (`place_demo_order`); en la ruta Stripe sigue la tarifa general |
| «Cupones propios de cada tienda: no» | **Incluidos** (`business_coupons`, panel del vendedor); en la ruta Stripe solo valen los globales |
| «Carrito no sincronizado entre dispositivos» | **Incluido**: carrito guardado en la base y fusión con el de invitado |
| «Fecha estimada de entrega: de ejemplo» | **Calculada** con horario, festivos y reglas de pasos |
| «Finanzas del vendedor y paneles del administrador con datos de ejemplo» | **Conectados** a datos reales (liquidaciones simuladas) |
| «Resto de pantallas del panel con el diseño anterior» | **Rediseñadas** con Nexo |
| «Comisión, por ejemplo 8 %» | **3 % por defecto** (`commission_bps = 300`), editable |
| «Autores: por completar» | Juan Pablo Mercado |
| «Textos en inglés parciales» | Siguen **parciales** (9 secciones en archivos de mensajes) |
| «Sin conexión real con paqueterías, sin pagos reales a vendedores, solo México, sin factura fiscal, sin app móvil» | Se mantienen como límites |

La tabla anterior describe el estado al 07/12/2026. Después, el envío por tienda y los cupones de tienda quedaron también en la ruta de Stripe (cotización en la base, ver OM-ARQ-01, sección 8.2).

## 4. Correcciones a la documentación anterior

Al revisar `docs/DOCUMENTACION_TECNICA.md` y `docs/DOCUMENTACION_FUNCIONAL.md` se corrigieron afirmaciones que ya no eran ciertas (ver el encabezado de cada uno): el carrito ya no es solo local; los mensajes de `messages/*.json` ya cubren más que `common` y `home`; hay cinco rutas HTTP, no una; la cantidad de pruebas (159 unitarias en 20 archivos y 8 e2e); y se añadieron las tablas, columnas, rutas y funciones de Nexo.

## 5. Trabajo pendiente conocido

| N.º | Pendiente | Referencia |
| --- | --- | --- |
| 1 | Probar el pago con Stripe en modo de prueba con claves configuradas | OM-ERS-01, NI-09 |
| 2 | Hacer cumplir la ventana de devolución propia de cada tienda en `request_return` (hoy 30 días fijos) | OM-ERS-01, NI-06 |
| 3 | Terminar de mover los textos de interfaz a `messages/*.json` | OM-ARQ-01 §5 |
| 4 | Configurar las variables del repositorio para las e2e en CI y añadir una de compra completa | OM-PRU-01 §8 |
| 5 | Revisión de accesibilidad con lector de pantalla y pruebas en dispositivos reales | OM-UI-01 §8–9 |
| 6 | Bajar el LCP móvil a menos de 2.5 s (hoy 3.1 a 3.7 s en producción) y reducir el tiempo de bloqueo | OM-PRU-01 §6 y §9 |
| 7 | Regenerar los PDF de `docs/` a partir de los Markdown | `docs/README.md` |

## 6. Versiones de este conjunto de documentos

| Versión | Fecha | Cambio |
| --- | --- | --- |
| 1.0 | 07/12/2026 | Creación del conjunto OM-* a partir del código, de la documentación previa y del borrador en PDF del 06/12/2026 |
| 1.1 | 26/12/2026 | Actualización con las mejoras de seguridad, pago con Stripe, navegación, rendimiento y pruebas |
| 1.2 | 27/12/2026 | Rediseño 3D, mejoras de rendimiento y observabilidad y correcciones de QA |
| 1.3 | 28/12/2026 | Datos y fotos de ejemplo, velocidad en celular, compra probada de principio a fin y revisión en celular, tablet y computadora |
