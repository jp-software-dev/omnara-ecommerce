# OMNARA

### Plan y resultados de pruebas · Versión 1.0

| Responsable elaboración | Responsable aprobación | Fecha | Versión |
| --- | --- | --- | --- |
| Juan Pablo Mercado | NA (No aplica) | 07/12/2026 | 1.0 |

## 1. Estrategia

| Nivel | Herramienta | Qué cubre | Cuándo corre |
| --- | --- | --- | --- |
| Análisis estático | ESLint (`npm run lint`) y TypeScript (`npm run typecheck`) | Estilo y tipos | CI en cada *pull request* y en `main`/`development` |
| Unitarias | Vitest (`npm test`) | Lógica pura de `src/lib` y `src/stores` | CI |
| Reglas de base de datos | `supabase/tests/database_checks.sql` | RLS, funciones, disparadores y reglas de dinero y envío | A mano, en una transacción que siempre se revierte |
| Extremo a extremo | Playwright (`npm run e2e`) | Humo de páginas públicas, carrito y accesibilidad | A mano; en CI si están las variables de Supabase |
| Accesibilidad | axe-core sobre Playwright | WCAG 2.1 AA en las páginas públicas | Junto con las e2e |

## 2. Resultados de las pruebas unitarias

Ejecución del 26/12/2026: **25 archivos, 192 pruebas, todas pasan**. La tabla detalla los archivos revisados el 07/12/2026.

| Archivo | Pruebas | Qué verifica |
| --- | ---: | --- |
| `email-templates.test.ts` | 27 | Plantillas de correo en ES/EN, con escape de HTML |
| `validation.test.ts` | 20 | Esquemas zod (productos, negocios, cupones, direcciones, solicitud de vendedor por pasos…) |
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

## 3. Pruebas de extremo a extremo (8)

| Archivo | Prueba |
| --- | --- |
| `smoke.spec.ts` | La portada carga en español e inglés |
| `smoke.spec.ts` | Un producto se agrega a la bolsa y aparece en ella |
| `smoke.spec.ts` | Una bolsa desactualizada se marca y un botón la corrige |
| `smoke.spec.ts` | Las áreas privadas mandan al visitante a iniciar sesión |
| `smoke.spec.ts` | La ruta de correos rechaza llamadas sin el secreto |
| `smoke.spec.ts` | Las páginas públicas de negocios cargan |
| `a11y.spec.ts` | Escaneo axe-core (WCAG 2.1 AA) de todas las páginas públicas rediseñadas |
| `cart-sync.spec.ts` | El carrito guardado: inicia sesión con la cuenta de prueba del cliente (`.env.test-accounts`, archivo local ignorado por git) y se omite si falta |

Todas leen o usan cuentas de prueba: **nunca crean pedidos**.

## 4. Reglas de base de datos (`database_checks.sql`)

~1,190 líneas que se pegan completas en el editor SQL (o `psql -f`) y corren en una transacción que siempre se revierte. Cubren, entre otras cosas: adjuntos y pagos, envíos y eventos, calendario y motor con reloj simulado, operaciones, cancelación y envío solo a México, analítica, calificaciones, cupón en reembolso total, envío por paquete, notificaciones y permisos, y las reglas de Nexo (disparador de verificación, seguimiento de tiendas, calificaciones, restricciones, envío por tienda y totales por envío, cupones de tienda y RLS del carrito). Los pedidos de las secciones de compra se hacen como **invitado** para no darle al administrador que corre el script permisos que un invitado no tiene. El resultado esperado es el aviso `ALL CHECKS PASSED`.

> Este script se ejecuta contra la base real dentro de una transacción revertida; **no se corrió al preparar esta versión del documento**, así que aquí no se reporta un resultado. Debe correrse antes de cada entrega y terminar en `ALL CHECKS PASSED`.

## 5. Casos de prueba manuales sugeridos (humo funcional)

| ID | Caso | Resultado esperado |
| --- | --- | --- |
| M-01 | Comprar como invitado con la tarjeta `4242…` (o con el pago simulado) | Pedido confirmado, correo en cola, un envío por tienda |
| M-02 | Carrito con dos tiendas | Un solo pago, dos paquetes, envío calculado por tienda (ruta de demostración) |
| M-03 | Agregar al carrito sin sesión, iniciar sesión en otro navegador | El carrito aparece fusionado y sin pasar del stock |
| M-04 | Cupón de tienda | Solo descuenta el subtotal de esa tienda |
| M-05 | Cancelar un envío en `preparing` | Existencias devueltas y uso del cupón devuelto |
| M-06 | Confirmar entrega y reseñar | Aparece la insignia «compra verificada» |
| M-07 | Devolución: solicitar → rechazar → escalar → resolver → reembolsar | Estados en orden; el envío no se reembolsa |
| M-08 | Solicitud de vendedor en tres pasos → aprobar | Tienda creada con tipo, ciudad y estado; el usuario pasa a vendedor |
| M-09 | Un vendedor intenta abrir `/admin/usuarios` | Es redirigido |
| M-10 | Webhook de Stripe con firma inválida | `400`, sin pedido |

## 6. Límites conocidos de la cobertura

- No hay pruebas e2e de compra completa. Las que inician sesión se corren a mano con las cuentas de prueba.
- Los chequeos de base de datos no corren en CI. Las e2e solo corren en CI si el repositorio tiene las variables de Supabase.
- No se miden porcentajes de cobertura de código.
- El webhook y la cotización de Stripe tienen pruebas unitarias y SQL, pero no se han probado contra Stripe.
