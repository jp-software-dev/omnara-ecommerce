# OMNARA

### Especificación de casos de uso del sistema

| | |
| --- | --- |
| **AUTOR** | Juan Pablo Mercado |
| **VERSIÓN** | 1.2 (27/12/2026) |

Los actores son: **Visitante** (sin cuenta), **Cliente**, **Vendedor**, **Administrador** y **Sistema programado** (`pg_cron`). Un cliente, vendedor o administrador hereda lo que puede hacer el visitante. Contexto en [OM-IGS-01](OM-IGS-01-Informe-General-del-Sistema.md) §8–9; reglas de negocio en [OM-ERS-01](OM-ERS-01-Requisitos.md).

## 1. Índice de casos de uso

### Catálogo y tiendas
| ID | Caso de uso | Actor |
| --- | --- | --- |
| CU-01 | Buscar y filtrar productos | Visitante |
| CU-02 | Ver la ficha de un producto | Visitante |
| CU-03 | Comparar productos | Visitante |
| CU-04 | Ver una tienda y el directorio de tiendas | Visitante |
| CU-05 | Guardar favoritos | Cliente |
| CU-06 | Seguir una tienda | Cliente |
| CU-53 | Recorrer el carrusel 3D | Visitante |

### Cuenta y acceso
| ID | Caso de uso | Actor |
| --- | --- | --- |
| CU-07 | Registrarse | Visitante |
| CU-08 | Iniciar y cerrar sesión | Cliente, Vendedor, Administrador |
| CU-09 | Recuperar contraseña | Cliente |
| CU-10 | Administrar direcciones | Cliente |
| CU-11 | Descargar mis datos | Cliente |
| CU-12 | Solicitar la eliminación de mi cuenta | Cliente |
| CU-13 | Ver notificaciones y elegir cuáles recibir | Cliente, Vendedor |
| CU-52 | Activar y usar el segundo factor | Cliente, Vendedor, Administrador |

### Compra y pago
| ID | Caso de uso | Actor |
| --- | --- | --- |
| CU-14 | Agregar al carrito | Visitante |
| CU-15 | Conservar el carrito entre dispositivos | Cliente |
| CU-16 | Aplicar un cupón | Visitante |
| CU-17 | Pagar (Stripe o pago simulado) | Visitante |
| CU-18 | Ver la confirmación y el comprobante | Visitante |

### Envíos y posventa
| ID | Caso de uso | Actor |
| --- | --- | --- |
| CU-19 | Seguir un pedido por paquete | Visitante (con token) / Cliente |
| CU-20 | Cancelar un envío antes de que salga | Visitante (con token) / Cliente |
| CU-21 | Confirmar la entrega | Visitante (con token) / Cliente |
| CU-22 | Calificar el envío | Visitante (con token) / Cliente |
| CU-23 | Reseñar un producto | Cliente |
| CU-24 | Preguntar al vendedor y responder | Cliente, Vendedor |
| CU-25 | Solicitar una devolución | Cliente |
| CU-26 | Decidir una devolución | Vendedor |
| CU-27 | Escalar una devolución a Omnara | Cliente |
| CU-28 | Resolver una disputa y reembolsar | Administrador |
| CU-29 | Reponer al inventario un artículo devuelto | Vendedor, Administrador |
| CU-30 | Enviar un mensaje de contacto | Visitante |

### Vendedor
| ID | Caso de uso | Actor |
| --- | --- | --- |
| CU-31 | Solicitar abrir una tienda | Cliente |
| CU-32 | Editar mi negocio y mis políticas | Vendedor |
| CU-33 | Gestionar productos, variantes e imágenes | Vendedor |
| CU-34 | Ajustar inventario | Vendedor |
| CU-35 | Atender pedidos (preparando, enviado, rastreo) | Vendedor |
| CU-36 | Gestionar cupones de mi tienda | Vendedor |
| CU-37 | Consultar ventas, saldo y liquidaciones | Vendedor |

### Administración
| ID | Caso de uso | Actor |
| --- | --- | --- |
| CU-38 | Revisar solicitudes de vendedor | Administrador |
| CU-39 | Gestionar tiendas (alta, edición, pausa, verificación) | Administrador |
| CU-40 | Gestionar usuarios y roles | Administrador |
| CU-41 | Moderar reseñas y preguntas | Administrador |
| CU-42 | Gestionar promociones de la plataforma | Administrador |
| CU-43 | Operar envíos (pausar, forzar paso, incidentes) | Administrador |
| CU-44 | Configurar el calendario de entregas | Administrador |
| CU-45 | Registrar liquidaciones a vendedores | Administrador |
| CU-46 | Consultar cumplimiento y analítica | Administrador, Vendedor |
| CU-47 | Gestionar correos y mensajes de contacto | Administrador |
| CU-48 | Consultar la bitácora | Administrador |
| CU-49 | Atender solicitudes de datos | Administrador |

### Plataforma
| ID | Caso de uso | Actor |
| --- | --- | --- |
| CU-50 | Avanzar los envíos con el calendario | Sistema programado |
| CU-51 | Enviar correos pendientes y recordatorios | Sistema programado |

## 2. Diagramas por subsistema

```mermaid
flowchart LR
  V([Visitante]) --- CU14["CU-14 Agregar al carrito"]
  V --- CU16["CU-16 Aplicar cupón"]
  V --- CU17["CU-17 Pagar"]
  V --- CU18["CU-18 Confirmación"]
  C([Cliente]) --- CU15["CU-15 Carrito entre dispositivos"]
  C --- CU19["CU-19 Seguir pedido"]
  C --- CU21["CU-21 Confirmar entrega"]
  C --- CU25["CU-25 Solicitar devolución"]
  S([Vendedor]) --- CU26["CU-26 Decidir devolución"]
  S --- CU35["CU-35 Atender pedidos"]
  A([Administrador]) --- CU28["CU-28 Resolver disputa"]
  P([Sistema programado]) --- CU50["CU-50 Avanzar envíos"]
```

## 3. Especificación detallada de los casos principales

### CU-14 / CU-15 — Agregar al carrito y conservarlo entre dispositivos

| Campo | Contenido |
| --- | --- |
| Actores | Visitante; Cliente (para la sincronización) |
| Precondición | El producto está activo, su tienda activa y la variante elegida tiene existencias |
| Flujo principal | 1. La persona elige talla/color y agrega. 2. El carrito local (Zustand, `localStorage`) limita la cantidad a las existencias. 3. Si hay sesión, tras 600 ms se guarda con `save_my_cart` (reemplazo atómico de las líneas). |
| Flujos alternos | **Inicio de sesión con carrito de invitado:** se lee el carrito guardado, se suman las cantidades de la misma variante sin pasar de las existencias y solo después empieza a guardar; así un carrito vacío aún no sincronizado nunca borra el guardado. **Cambio pendiente al recargar:** si hay un cambio sin enviar, manda el carrito de este navegador. |
| Postcondición | El carrito se agrupa por vendedor. El precio mostrado es de referencia: el cobro lo recalcula el servidor |
| Reglas | Máximo 50 líneas; variantes agotadas o de productos inactivos se omiten al guardar |

### CU-17 — Pagar

| Campo | Contenido |
| --- | --- |
| Actores | Visitante o Cliente |
| Precondición | Carrito con al menos una línea disponible; dirección en México |
| Flujo principal | 1. El checkout muestra paquetes (uno por tienda), envío por tienda, fecha estimada y el aviso de cambios del carrito. 2. La persona elige o captura la dirección y, opcionalmente, un cupón. 3. `createCheckoutSession` comprueba el límite por visitante y la base recalcula todo. 4. **Con clave de Stripe:** cotiza, crea la sesión de Stripe (modo de prueba) y redirige; el webhook firmado crea el pedido en una transacción. **Sin clave y con demostración activa:** `place_demo_order` crea el pedido `DEMO-XXXXXXXX` en la base. |
| Flujos alternos | Cupón inválido o vencido → se informa y no se aplica. Existencias insuficientes → el pago se rechaza con el motivo. Más de 5 pedidos demo por comprador o 60 por hora, o 5 por visitante por hora → se rechaza. Más de 30 cotizaciones de Stripe en 10 minutos → se pide esperar. |
| Postcondición | Pedido pagado con un envío por tienda; existencias descontadas con movimiento `sale`; uso del cupón contado; correos encolados |
| Reglas | Valen igual para el pago simulado y para Stripe. El envío de cada paquete es el de su tienda (`shipping_cost_mxn_cents`) o la tarifa general ($99 MXN); es gratis si la parte del carrito de ese paquete alcanza el umbral; el descuento de un cupón de tienda cae solo en el paquete de esa tienda |

### CU-19 a CU-22 — Seguimiento, cancelación, entrega y calificación

| Campo | Contenido |
| --- | --- |
| Actores | Cliente; invitado con el token del pedido |
| Flujo principal | 1. Cada envío recorre `confirmed → preparing → shipped → in_transit → arrived_state → out_for_delivery → delivered → completed`. 2. El cliente ve la línea de tiempo con fechas reales y estimadas. 3. Cuando recibe, confirma «Ya lo recibí» (`confirm_delivery`) y el envío pasa a `completed`. 4. Con el envío cerrado puede calificarlo (1–5, una vez). |
| Flujos alternos | **Cancelar:** mientras esté `confirmed` o `preparing`; las existencias vuelven, el reembolso es simulado (el envío solo si se cancela todo el pedido) y se devuelve el uso del cupón. **Incidente o pausa:** se muestra un aviso con la nueva fecha estimada y se envía correo. |
| Reglas | Nunca se cierra solo; recordatorios por correo a los 2 y 7 días. Los pasos de paquetería solo ocurren de lunes a sábado de 08:00 a 20:00 (hora de Ciudad de México) y sin festivos |

### CU-23 — Reseñar un producto

Precondición: el envío del artículo está cerrado. Una reseña por cliente y producto, de 1 a 5 estrellas con título y comentario opcionales. La marca «compra verificada» la fija la base de datos; un administrador puede ocultar la reseña sin borrarla y deja de contar en promedios.

### CU-25 a CU-29 — Devoluciones

```mermaid
stateDiagram-v2
  [*] --> requested: Cliente solicita (≤ 30 días desde la entrega)
  requested --> approved: Vendedor aprueba
  requested --> rejected: Vendedor rechaza
  rejected --> escalated: Cliente escala a Omnara
  escalated --> approved: Admin resuelve a favor
  escalated --> closed: Admin resuelve en contra
  approved --> refunded: Admin ejecuta el reembolso
  approved --> approved: Vendedor/Admin repone al inventario (una vez)
  refunded --> [*]
  closed --> [*]
```

El monto reembolsado es el precio del artículo menos su parte del descuento; el envío no se reembolsa. Comprador, vendedor y administrador conversan en un hilo y pueden adjuntar una imagen (JPG, PNG o WebP, hasta 3 MB). Los artículos de productos propios de Omnara pasan directo al administrador.

### CU-31 / CU-38 — Solicitar abrir una tienda y revisarla

| Campo | Contenido |
| --- | --- |
| Actores | Cliente; Administrador |
| Flujo principal | 1. El cliente llena el formulario de **tres pasos** en `/vender`: tipo de vendedor (profesional o particular) y datos de la tienda (incluye ciudad y estado); datos legales y de pago (de la cuenta bancaria solo se guardan los últimos 4 dígitos); documento de identidad (JPG, PNG, WebP o PDF, hasta 5 MB, bucket privado) y aceptación de términos. 2. El administrador revisa en `/admin/solicitudes` con un enlace temporal al documento. 3. Aprueba con un *slug* editable: en una sola transacción se crea la tienda (con tipo, ciudad y estado), el usuario pasa a `vendor` y la solicitud se cierra. 4. Si rechaza, escribe un motivo que el solicitante ve. |
| Reglas | Una solicitud abierta por persona; el dueño no puede ser administrador ni tener ya una tienda; el solicitante recibe un correo con la decisión |

### CU-36 — Gestionar cupones de mi tienda

El vendedor crea cupones (porcentaje o monto fijo, mínimo de compra, vencimiento, límite de usos) que **descuentan solo sobre el subtotal de su tienda**. Un código no puede existir a la vez como código global y como cupón de tienda ni repetirse entre tiendas. Puede activarlos o desactivarlos; el administrador ve todos.

### CU-45 — Registrar liquidaciones

`seller_balance` calcula lo que se le debe a cada vendedor (envíos cerrados, menos comisión, sin devoluciones abiertas o reembolsadas). `create_simulated_payout` registra el pago como un asiento del libro: bloquea las partidas para que nunca se paguen dos veces. No se mueve dinero.

### CU-50 / CU-51 — Tareas programadas

| Tarea (`pg_cron`) | Frecuencia | Qué hace |
| --- | --- | --- |
| `omnara-advance-shipments` | cada 5 min | Aplica cada paso de envío vencido, con la hora en que debía ocurrir |
| `omnara-shipment-reminders` | cada 30 min | Crea recordatorios de confirmación de entrega |
| `omnara-send-emails` | cada 5 min | Si hay correos pendientes, llama a `/api/cron/send-emails` con el secreto compartido |

### CU-52 — Activar y usar el segundo factor

| Campo | Contenido |
| --- | --- |
| Actores | Cliente, Vendedor, Administrador |
| Precondición | Sesión iniciada y una aplicación de autenticación |
| Flujo principal | 1. En `/cuenta/seguridad` se escanea el código QR y se confirma con un código. 2. En los siguientes inicios de sesión, `/verificacion` pide el código de 6 dígitos. |
| Flujos alternos | Código incorrecto: se informa y no se avanza. Teléfono perdido: el factor se elimina desde el panel de Supabase |
| Reglas | Es opcional. Con el factor activado, los permisos de administrador y vendedor exigen haberlo usado, también contra la API |

### CU-53 — Recorrer el carrusel 3D

| Campo | Contenido |
| --- | --- |
| Actores | Visitante |
| Precondición | Portada o categoría con al menos 3 productos con foto |
| Flujo principal | 1. El carrusel avanza solo cada 5 s. 2. La persona usa flechas, marcadores, arrastre o la pausa. 3. El panel lista los productos del *look* al frente. 4. Al pulsar la foto o el «+» se abre la ficha. |
| Flujos alternos | Animaciones del sistema apagadas: cambia con fundido, sin girar. En categorías con menos de 3 productos se muestra solo el título |

## 4. Matriz de trazabilidad

| Objetivo (OM-IGS-01 §2) | Casos de uso |
| --- | --- |
| 1 Catálogo | CU-01 a CU-06 |
| 2 Compra multitienda | CU-14 a CU-18 |
| 3 Seguimiento por paquete | CU-19 a CU-22, CU-50 |
| 4 Roles | CU-07, CU-08, CU-40 |
| 5 Panel del vendedor | CU-32 a CU-37 |
| 6 Control del administrador | CU-38 a CU-49 |
| 7 Confianza | CU-04, CU-23, CU-24, CU-39, CU-41 |
| 8 Devoluciones | CU-25 a CU-29 |
| 9 Datos personales | CU-11, CU-12, CU-48, CU-49, CU-52 |
| 10 Experiencia moderna | Transversal (ver [OM-UI-01](OM-UI-01-Guia-de-Diseno-de-Interfaz.md)) |
