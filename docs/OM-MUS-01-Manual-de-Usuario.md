# OMNARA

### Manual de usuario · Versión 1.3 (28/12/2026)

Cómo se usa Omnara, escrito en lenguaje sencillo para quien compra, quien vende y quien administra. Los términos están en el glosario de [OM-IGS-01](OM-IGS-01-Informe-General-del-Sistema.md) §13.

> **Importante:** Omnara es un proyecto de demostración. **Nada es real**: no se cobra dinero ni se envía nada físico. Si pagas con Stripe, usa la tarjeta de prueba `4242 4242 4242 4242`, cualquier fecha futura y cualquier CVC. Usa datos de ejemplo, no información personal real.

# Parte A · Para quien compra

## A.1 Entrar al sitio
Abre el sitio; te lleva a `/es` (español). Con el selector del encabezado cambias a inglés y de pesos (MXN) a dólares (USD). Puedes recorrer y comprar **sin cuenta**; se pide cuenta para reseñar, preguntar, ver tus pedidos o vender.

**Instalar el sitio:** desde el menú del navegador puedes usar «Instalar» o «Agregar a la pantalla de inicio»; necesita conexión a internet.

## A.2 Registrarte e iniciar sesión
1. **Registro:** `/signup`. Escribe tu correo y una contraseña; el sitio la revisa contra filtraciones conocidas (solo envía un fragmento cifrado). Confirma tu correo.
2. **Iniciar sesión:** `/login`.
3. **Olvidé mi contraseña:** `/recuperar` te manda un enlace; abre `/restablecer` y escribe la nueva.
Al cambiarla se cierran tus sesiones en otros dispositivos.
4. **Segundo factor (opcional):** en `/cuenta/seguridad` actívalo escaneando el código QR con una aplicación de autenticación. A partir de entonces, al iniciar sesión se te pide un código de 6 dígitos. Si pierdes el teléfono, pide a un administrador de la plataforma que lo quite.

## A.3 Encontrar productos

- **Carrusel 3D:** en la portada y en cada categoría avanza solo cada 5 segundos. Puedes pausarlo, usar las flechas o los números, o arrastrarlo. A un lado verás los productos que forman el *look*; el «+» abre la ficha.
- **Buscar:** la barra del encabezado busca por producto y por nombre de tienda. No importan los acentos («lampara» encuentra «Lámpara») y se perdona un error de dedo en palabras de 4 letras o más. Los filtros muestran cuántos resultados tiene cada opción.
- **Categorías:** ropa, calzado, electrónica, accesorios y hogar; filtra por color, talla, género o vendedor y ordena por novedad o precio.
- **Ficha del producto:** fotos con zoom, talla y color, la tienda que lo vende (con su calificación y si está verificada), la condición (**nuevo** o **segunda mano**, con una nota sobre el estado), precio anterior si hay oferta, envíos y devoluciones, preguntas y reseñas.
- **Comparar:** el botón *Comparar* agrega hasta 4 productos; `/comparar` los muestra lado a lado (también si entras sin usar la barra) y resalta el mejor precio. En cada ficha, «Compara con otros negocios» muestra el mismo artículo en otras tiendas.
- **Favoritos:** el corazón guarda el producto; la campana te avisa si baja de precio o vuelve a haber existencias (no se envía correo). **Seguir** una tienda la agrega a tus tiendas.
- **Tiendas:** `/negocios` lista todas; cada tienda tiene su página con sus políticas de envío y devolución.

## A.4 Comprar
1. **Agregar al carrito:** elige talla y color y agrega. Si tienes sesión, tu carrito se guarda y te sigue a otros dispositivos; si lo armaste como invitado, se suma al guardado al iniciar sesión (sin pasar de las existencias).
2. **Carrito (`/carrito`):** tus productos aparecen agrupados por vendedor. Si un precio o las existencias cambiaron, verás un aviso con un botón para actualizar; **siempre se cobra el precio actual**.
3. **Checkout (`/checkout`):** elige una dirección guardada o escribe una (**solo México**). Verás cuántos **paquetes** son (uno por tienda), el envío de cada uno, su fecha estimada de entrega y puedes escribir un **cupón** (de Omnara o de una tienda; el de una tienda solo descuenta los productos de esa tienda).
4. **Pagar:** con Stripe, en su página segura (Omnara nunca guarda tu tarjeta). Si el sitio está en modo demostración verás un aviso de *Pago simulado* y se crea un pedido de ejemplo sin tarjeta. Antes de pagar, marca la casilla de que revisaste la dirección, los envíos y las condiciones; sin ella el botón de pago está apagado.
5. **Confirmación:** muestra el seguimiento de cada paquete y tu recibo, que puedes descargar en PDF o imprimir; también te llega un correo con el comprobante en PDF. Si compraste como invitado, guarda el enlace de confirmación.

## A.5 Seguir tu pedido
En `/cuenta/pedidos` (o con el enlace del correo si compraste como invitado) ves cada paquete por separado:

`Confirmado → Preparando → Enviado → En tránsito → Llegó a tu estado → En reparto → Entregado → Completado`

- Los pasos de paquetería ocurren de **lunes a sábado, de 8:00 a 20:00 (hora de Ciudad de México)** y sin festivos. Si hay un retraso o un incidente verás un aviso con la nueva fecha y recibirás un correo.
- **Cancelar:** puedes hacerlo mientras el paquete esté *Confirmado* o *Preparando*; las existencias vuelven a la tienda y el reembolso es simulado.
- **Ya lo recibí:** cuando te llegue, pulsa este botón. **El pedido nunca se cierra solo**; te recordamos por correo a los 2 y 7 días.
- Con el pedido cerrado puedes **calificar el envío** (1 a 5 estrellas, una sola vez) y **reseñar** cada producto.

## A.6 Reseñas y preguntas
- **Reseñar:** solo quien ya recibió el producto; una reseña por producto; aparece la insignia «compra verificada».
- **Preguntar al vendedor:** en la ficha, hasta 5 preguntas por hora. Las preguntas y respuestas son públicas.

## A.7 Devoluciones
1. En el detalle de tu pedido elige el artículo y pulsa pedir devolución (hasta **30 días después de la entrega**, una vez por artículo); cuenta el motivo.
2. El vendedor **aprueba** o **rechaza**. Puedes conversar con él y adjuntar una foto (JPG, PNG o WebP, hasta 3 MB).
3. Si rechaza y no estás de acuerdo, **pide la revisión de Omnara**; un administrador decide.
4. Si se aprueba, un administrador registra el **reembolso**: el precio del artículo menos su parte de cualquier descuento (el envío no se reembolsa).
5. Sigue el caso en `/cuenta/devoluciones`.

## A.8 Tu cuenta
- **Direcciones** (`/cuenta/direcciones`): hasta 10, una predeterminada, solo México.
- **Favoritos y tiendas seguidas.**
- **Notificaciones:** la campana del encabezado muestra los avisos de tu pedido; puedes apagar «el avance de mis pedidos».
- **Seguridad** (`/cuenta/seguridad`): activar o quitar el segundo factor.
- **Privacidad** (`/cuenta/privacidad`): **descargar tus datos** en JSON y **pedir la eliminación de tu cuenta** (la atiende un administrador).
- **Ayuda y contacto:** `/ayuda` y `/contacto`. También están los términos y el aviso de privacidad.

# Parte B · Para quien vende

## B.1 Abrir tu tienda
1. Inicia sesión y entra a `/vender`.
2. **Paso 1:** elige si eres **profesional** (negocio formal) o **particular** (venta ocasional) y escribe los datos de tu tienda, incluida tu ciudad y estado.
3. **Paso 2:** datos legales y de pago (de tu cuenta bancaria solo se guardan los últimos 4 dígitos).
4. **Paso 3:** sube tu identificación (JPG, PNG, WebP o PDF, hasta 5 MB; solo la ven los administradores) y acepta los términos.
5. Espera la revisión. Te llegará un correo con la decisión; si la rechazan verás el motivo y puedes volver a aplicar. Al aprobarse, tu cuenta pasa a **vendedor** y tu tienda existe.

## B.2 Tu panel (`/admin`)
Verás solo lo que te corresponde:

| Sección | Para qué |
| --- | --- |
| Resumen | Ventas reales, saldo y resumen de tu actividad |
| Mi negocio | Logo, banner, lema, ciudad, **costo de envío**, días de preparación y política de devoluciones |
| Productos | Crear y editar productos, con campos propios de cada categoría, **condición** (nuevo o segunda mano), nota de estado y precio anterior |
| Variantes e imágenes | Dentro del producto: SKU, talla, color, precio propio, existencias y fotos (con portada) |
| Inventario | Ajustar existencias; las bajas se resaltan |
| Pedidos | Ver los pedidos con tus artículos, marcar **preparando** y registrar el rastreo y los envíos de **tus** artículos |
| Devoluciones | Aprobar o rechazar, conversar, y **reponer al inventario** si el artículo regresó bien (una sola vez) |
| Preguntas | Responder las preguntas públicas de tus productos |
| Promociones | **Cupones de tu tienda** (porcentaje o monto fijo, mínimo, vencimiento, límite de usos); se pueden activar y desactivar |
| Cumplimiento | Tiempos de preparación y tránsito, puntualidad y devoluciones, con descarga CSV |
| Pagos | Tu saldo y liquidaciones (simuladas); ahí ves por qué una venta aún no se te paga |
| Analítica | Ventas por día, productos más vendidos y pedidos pagados |

## B.3 Reglas que te conviene conocer
- Tienes **24 horas desde el pago** para enviar; el sistema avanza el seguimiento solo (las guías y paqueterías son de demostración).
- Omnara se queda una **comisión** (3 % por defecto) de cada venta.
- Una venta **se liquida** cuando el cliente confirma la entrega y no tiene una devolución abierta o reembolsada.
- Un cupón tuyo solo descuenta tus productos.

# Parte C · Para quien administra

El administrador ve todo lo del vendedor sobre cualquier tienda y, además:

| Sección | Para qué |
| --- | --- |
| Solicitudes (`/admin/solicitudes`) | Abrir el documento (enlace temporal), **aprobar** con un *slug* editable (crea la tienda y promueve al usuario) o **rechazar** con motivo |
| Negocios | Alta y edición de tiendas, **pausar**, **verificar** y marcar tienda oficial |
| Usuarios | Cambiar roles (no el propio) |
| Reseñas y preguntas | Ocultar y restaurar sin borrar |
| Devoluciones | Resolver disputas y ejecutar el reembolso |
| Promociones | Códigos de la plataforma |
| Envíos | Filtrar, **pausar**, forzar el siguiente paso y registrar incidentes (retraso, intento fallido, paquete dañado) |
| Calendario | Horario, días laborales, festivos y tiempo de cada paso |
| Cumplimiento | Embudo de envío a reseña, tiempos, puntualidad, devoluciones por motivo, tabla por vendedor y comisión, con CSV |
| Pagos | Registrar liquidaciones simuladas |
| Correos | Estado de la cola y del envío programado, enviar ahora y reintentar los fallidos |
| Mensajes | Bandeja de contacto |
| Bitácora | Quién cambió qué (no se puede editar) |
| Solicitudes de datos | Atender eliminaciones de cuenta |

**Primer administrador y configuración:** ver [OM-DSP-01](OM-DSP-01-Despliegue-y-Operacion.md) §4 y §10.

# Preguntas frecuentes

| Pregunta | Respuesta |
| --- | --- |
| ¿Se cobra de verdad? | No. Es un proyecto de demostración; el pago es de prueba o simulado |
| ¿Puedo comprar sin cuenta? | Sí, solo con tu correo; no podrás reseñar ni preguntar |
| ¿Por qué mi carrito cambió de precio? | El precio vigente manda; el aviso del carrito te lo dice antes de pagar |
| ¿Puedo recibir fuera de México? | No |
| ¿Cuándo se cierra mi pedido? | Solo cuando tú pulsas «Ya lo recibí» |
| ¿Hay factura? | El comprobante es de ejemplo y no sustituye una factura fiscal |
| ¿Cómo borro mi cuenta? | `/cuenta/privacidad` → solicitar eliminación |
