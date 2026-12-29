# OMNARA

### Informe general del sistema

Este documento da una visión general de Omnara: sus características, funcionalidades, mapa de navegación e historias de usuario. El detalle de requisitos, casos de uso, arquitectura, datos, API, despliegue, pruebas y diseño está en los demás documentos de [esta lista](README.md).

| | |
| --- | --- |
| **PROYECTO** | Omnara |
| **QUÉ ES** | Marketplace (tienda en línea donde venden muchas tiendas) en español e inglés |
| **AUTOR** | Juan Pablo Mercado |
| **CENTRO DE FORMACIÓN** | IUEM (materias *Comercio Electrónico* e *Ingeniería de Software I*) |
| **ÁREA** | Comercio electrónico y desarrollo web |
| **AÑO** | 2026 |
| **VERSIÓN DEL DOCUMENTO** | 1.3 (28/12/2026) |
| **REPOSITORIO** | https://github.com/jp-software-dev/omnara-ecommerce |
| **DEMO EN VIVO** | https://omnara-ecommerce.vercel.app |

**Logo.** Un cuadrado en color tinta con el ícono de una bolsa de compras y el nombre «OMNARA» en mayúsculas espaciadas.

## 1. Introducción

Omnara es un **marketplace**: en lugar de vender una sola empresa, venden muchas tiendas independientes dentro de un mismo sitio. Esas tiendas pueden ser **negocios formales** (perfil *profesional*) o **personas que venden de forma ocasional** (perfil *particular*). Quien compra encuentra todo en un solo lugar, ve quién vende cada producto, paga una sola vez y recibe cada paquete por separado, con su propio seguimiento.

Se venden productos nuevos y de segunda mano en cinco categorías (ropa, calzado, electrónica, accesorios y hogar). El sitio está en español e inglés, muestra precios en pesos mexicanos (con vista en dólares), tiene un diseño editorial claro con carrusel 3D y se adapta a celular y computadora.

> **Proyecto de demostración.** En Omnara **ningún producto es real y no se vende nada**. Los pedidos se crean y se les da seguimiento, pero no se cobra dinero ni se envía nada físico. El cliente de Stripe rechaza cualquier clave que no sea de prueba, de modo que no puede procesar un cargo real.

## 2. Objetivo

**Objetivo general.** Construir y poner en operación un marketplace en línea para México donde compradores y vendedores independientes se encuentren en un mismo sitio, con una compra sencilla (un solo pago), información clara y confiable de cada tienda y producto, seguimiento por paquete y herramientas de administración para operar el negocio.

**Objetivos específicos** (cómo se comprueba cada uno):

| N.º | Objetivo | Cómo se comprueba |
| --- | --- | --- |
| 1 | Ofrecer un catálogo fácil de recorrer, con búsqueda, categorías, filtros, comparador y favoritos | Una persona sin cuenta encuentra y compara productos |
| 2 | Permitir comprar a varias tiendas en un solo pedido | Un carrito con productos de dos tiendas se paga una vez y genera un envío por tienda |
| 3 | Dar seguimiento claro a cada paquete | Cada envío muestra sus etapas y fechas estimadas y permite confirmar la entrega |
| 4 | Manejar cuentas con roles (cliente, vendedor y administrador) | Cada rol ve solo sus pantallas y sus datos |
| 5 | Dar al vendedor un panel para productos, inventario, pedidos, preguntas, devoluciones, cupones y pagos | Un vendedor aprobado publica un producto y atiende un pedido sin ayuda técnica |
| 6 | Dar al administrador el control de la plataforma | Aprueba o rechaza solicitudes, pausa tiendas, modera reseñas, atiende disputas y consulta la bitácora |
| 7 | Generar confianza | Reseñas solo de compradores verificados, tiendas verificables, políticas visibles antes de pagar |
| 8 | Resolver devoluciones por artículo | La persona compradora abre una devolución, conversa con la tienda con fotos y puede pedir la revisión de Omnara |
| 9 | Proteger los datos personales | Contraseñas revisadas contra filtraciones, permisos a nivel de base de datos, descarga de datos y solicitud de eliminación |
| 10 | Ofrecer una experiencia moderna | Español e inglés, carrusel y efectos 3D, diseño adaptable |

## 3. Alcance

**Incluye** (por módulo):

| Módulo | Qué permite |
| --- | --- |
| Catálogo | Categorías, fichas con fotos, variantes de color y talla, existencias, especificaciones por categoría, condición (nuevo o segunda mano) y ofertas con precio anterior |
| Búsqueda y comparación | Búsqueda por producto o por tienda, filtros (color, talla, género, vendedor), comparador de hasta 4 productos, «mismo artículo en otros negocios» y favoritos |
| Tiendas | Página pública con calificación, seguidores, ciudad, sello de verificación, políticas de envío y devolución, y directorio de tiendas |
| Carrito y compra | Carrito agrupado por vendedor y **guardado en la base de datos para quien tiene sesión** (se fusiona con el carrito de invitado al iniciar sesión), aviso cuando cambia un precio o las existencias, cupones de la plataforma y **cupones de cada tienda**, direcciones guardadas, compra como invitado, envío cobrado **por tienda** y fecha estimada de entrega |
| Pagos | Pago con tarjeta mediante Stripe (modo de prueba), pago simulado en modo demostración y reembolsos |
| Pedidos y envíos | Confirmación por pantalla y correo, comprobante en PDF, seguimiento por paquete, cancelación antes del envío y confirmación de entrega |
| Cuenta del comprador | Pedidos, devoluciones, direcciones, favoritos, tiendas seguidas, notificaciones y privacidad (descarga de datos y eliminación de cuenta) |
| Reseñas y preguntas | Reseñas solo de compradores que ya recibieron el producto, calificación del envío y preguntas públicas al vendedor |
| Devoluciones | Solicitud por artículo, conversación con fotos, decisión del vendedor, disputa ante Omnara y reembolso |
| Alta y panel de vendedor | Solicitud en tres pasos con identificación, revisión del administrador y panel con resumen, productos, inventario, pedidos, devoluciones, preguntas, cupones, cumplimiento, pagos, analítica y datos del negocio |
| Administración | Usuarios, tiendas, solicitudes, reseñas, mensajes, promociones, envíos, calendario de entregas, correos, bitácora y solicitudes de datos |
| Notificaciones | Correos con cola de envío y reintentos; campana de avisos dentro del sitio |

**Fuera del alcance** (decisiones conscientes, ver también [OM-ERS-01](OM-ERS-01-Requisitos.md) §6):

- Cobros reales sin una cuenta de pasarela aprobada. Mientras no se conecte, opera en modo demostración.
- Facturación fiscal: el comprobante es de ejemplo y no sustituye una factura válida.
- Aplicación móvil propia (el sitio se adapta al celular).
- Envíos fuera de México.
- Conexión real con paqueterías: el seguimiento es simulado.
- Reparto real del dinero entre vendedores (haría falta Stripe Connect): las liquidaciones se registran y simulan.
- Chat en vivo (hay preguntas públicas y mensajes dentro de cada devolución).
- Otros tipos de venta (subastas, suscripciones, servicios).

## 4. Situación actual

Quien quiere vender poco o ocasionalmente no tiene cómo montar una tienda propia ni cómo cobrar; quien quiere comprar tiene que visitar varios sitios, pagar varias veces y confiar en desconocidos con poca información, sobre todo en artículos de segunda mano. Las dudas y devoluciones no tienen un canal claro y comparar precios entre vendedores toma tiempo.

## 5. Situación esperada

- Un solo carrito y un solo pago; cada tienda prepara su paquete y cada paquete tiene su seguimiento.
- Cada producto muestra la tienda, su tipo (profesional o particular), si está verificada, sus calificaciones, la condición del artículo y las políticas antes de pagar.
- Cualquier persona puede abrir su tienda con la misma cuenta de comprador, después de una revisión, con una comisión clara.
- Dudas y devoluciones por artículo, con conversación, fotos y la opción de pedir revisión a Omnara.
- El administrador revisa vendedores, modera, atiende disputas y deja registro de sus acciones.

## 6. Justificación

- **Confianza.** Comprar a desconocidos genera dudas; Omnara hace visible quién vende, qué opinan otros compradores y cuáles son las reglas de cada tienda.
- **Comodidad.** Reunir muchas tiendas en un pedido ahorra tiempo y evita repetir datos y pagos.
- **Oportunidad.** Abre un canal de venta a quienes no pueden costear una tienda propia, con reglas y costos claros.
- **Control.** El equipo administrador revisa vendedores, modera reseñas, atiende disputas y deja registro, lo que protege a ambas partes.

Técnicamente se eligió Next.js + Supabase porque la seguridad por filas (RLS) de Postgres permite que el **mismo cliente** sirva a tres roles sin duplicar reglas, y Vercel + Supabase dan un despliegue administrado sin servidores propios. Detalle en [OM-ARQ-01](OM-ARQ-01-Arquitectura.md).

## 7. Características del sistema

| Aspecto | Descripción |
| --- | --- |
| Framework | Next.js 16 (App Router) y React 19 |
| Lenguaje | TypeScript 5 |
| Estilos y componentes | Tailwind CSS v4, shadcn/ui sobre Base UI, lucide-react |
| Base de datos y acceso | Supabase: Postgres 17, Auth, Storage y Row Level Security |
| Pagos | Stripe (modo de prueba bloqueado) y pago simulado de demostración |
| Correo | Resend, con cola en base de datos (`email_outbox`) |
| Estado en el cliente | Zustand (carrito, comparador, moneda, favoritos) y TanStack Query |
| Idiomas y moneda | next-intl (`/es`, `/en`); MXN y USD con una sola tasa de cambio |
| Validación | zod en el servidor |
| Pruebas | Vitest (210 pruebas unitarias), Playwright + axe-core (35 pruebas e2e) y pruebas SQL de reglas de base de datos en CI |
| Despliegue | Vercel (aplicación) y Supabase (datos); `pg_cron` para envíos y correos programados |
| Dispositivos | Escritorio y celular (diseño adaptable) |

### Mapa de navegación por rol

```mermaid
flowchart LR
  I["Inicio · Categorías · Búsqueda · Tiendas · Ayuda (público)"] --> PR["Producto"]
  PR --> CA["Carrito"] --> CO["Checkout"] --> CF["Confirmación"]
  I --> L["Iniciar sesión / Registro"]
  L --> C1["Cuenta: pedidos, devoluciones, direcciones, privacidad, seguridad"]
  I --> V["Vender (solicitud)"]
  L --> A0["Panel /admin"]
  A0 --> VE["Vendedor: productos, inventario, pedidos, devoluciones, preguntas, promociones, pagos, mi negocio"]
  A0 --> AD["Administrador: todo lo anterior + usuarios, negocios, solicitudes, reseñas, envíos, calendario, correos, bitácora"]
```

## 8. Usuarios y roles

| Rol | Quién es | Qué hace además de navegar |
| --- | --- | --- |
| **Visitante / invitado** | Persona sin cuenta | Recorre el catálogo, compara y compra como invitado (solo pide correo) |
| **Cliente** (`customer`) | Cuenta registrada | Historial de pedidos, reseñas, preguntas, devoluciones, direcciones, favoritos, seguir tiendas, notificaciones, privacidad |
| **Vendedor** (`vendor`) | Dueño de una tienda aprobada (profesional o particular) | Todo lo del cliente + panel con sus productos, inventario, pedidos, devoluciones, preguntas, cupones, cumplimiento, pagos y analítica |
| **Administrador** (`admin`) | Operador de la plataforma | Todo sobre cualquier vendedor, producto o pedido + usuarios, tiendas, solicitudes, moderación, promociones, envíos, calendario, correos, bitácora y solicitudes de datos |
| **Sistema programado** | Tareas de `pg_cron` | Avanza los envíos cada 5 minutos, envía correos pendientes y recordatorios |

## 9. Diagrama de casos de uso

Los casos de uso se agrupan en subsistemas; la especificación completa está en [OM-ECU-01](OM-ECU-01-Casos-de-Uso.md).

```mermaid
flowchart LR
  V([Visitante])
  C([Cliente])
  S([Vendedor])
  A([Administrador])
  P([Sistema programado])
  CAT["Catálogo y tiendas"]
  CMP["Compra y pago"]
  ENV["Envíos y entrega"]
  POS["Posventa: reseñas, preguntas, devoluciones"]
  CTA["Cuenta y privacidad"]
  VEN["Vendedor: alta y panel"]
  ADM["Administración"]
  V --- CAT
  V --- CMP
  C --- CAT
  C --- CMP
  C --- ENV
  C --- POS
  C --- CTA
  S --- VEN
  S --- ENV
  S --- POS
  A --- ADM
  A --- POS
  P --- ENV
```

## 10. Historias de usuario

| ID | Como… | Quiero… | Para… | Módulo | Estado |
| --- | --- | --- | --- | --- | --- |
| HU-01 | Visitante | buscar productos y filtrarlos por categoría, vendedor, color o talla | encontrar rápido lo que busco | Catálogo | Hecha |
| HU-02 | Visitante | comparar hasta 4 productos lado a lado | decidir con el mejor precio y datos | Catálogo | Hecha |
| HU-03 | Visitante | ver la página de una tienda con su calificación, políticas y ubicación | saber si puedo confiar | Tiendas | Hecha |
| HU-04 | Cliente | guardar favoritos y seguir tiendas | volver a ellos | Catálogo | Hecha |
| HU-05 | Cliente | tener un carrito que me sigue entre dispositivos | no perder lo que elegí | Carrito | Hecha |
| HU-06 | Cliente | ver un aviso si cambió un precio o las existencias | no pagar de más por sorpresa | Carrito | Hecha |
| HU-07 | Cliente | pagar una sola vez un carrito con varias tiendas | comprar sin repetir pasos | Checkout | Hecha |
| HU-08 | Cliente | ver el costo de envío y la fecha estimada de cada paquete | saber cuánto y cuándo | Checkout | Hecha |
| HU-09 | Cliente | usar un cupón de la plataforma o de una tienda | pagar menos | Checkout | Hecha |
| HU-10 | Invitado | comprar sin crear cuenta | ahorrar tiempo | Checkout | Hecha |
| HU-11 | Cliente | seguir cada paquete y confirmar «ya lo recibí» | cerrar el pedido | Envíos | Hecha |
| HU-12 | Cliente | cancelar mientras no haya salido | evitar un envío que ya no quiero | Envíos | Hecha |
| HU-13 | Cliente | reseñar un producto que recibí y calificar el envío | ayudar a otros compradores | Reseñas | Hecha |
| HU-14 | Cliente | preguntar públicamente al vendedor | resolver dudas antes de comprar | Preguntas | Hecha |
| HU-15 | Cliente | pedir la devolución de un artículo y conversar con fotos | resolver un problema | Devoluciones | Hecha |
| HU-16 | Cliente | pedir la revisión de Omnara si el vendedor rechaza | que alguien neutral decida | Devoluciones | Hecha |
| HU-17 | Cliente | descargar mis datos y pedir la eliminación de mi cuenta | controlar mi información | Privacidad | Hecha |
| HU-18 | Cliente | solicitar abrir mi tienda (profesional o particular) | vender en Omnara | Alta de vendedor | Hecha |
| HU-19 | Vendedor | publicar productos con variantes, fotos y condición | vender | Panel | Hecha |
| HU-20 | Vendedor | marcar «preparando» y consultar la línea de tiempo del envío | cumplir los plazos | Panel | Hecha |
| HU-21 | Vendedor | crear cupones propios | promocionar mi tienda | Panel | Hecha |
| HU-22 | Vendedor | configurar mi costo de envío y políticas | dar condiciones claras | Panel | Hecha |
| HU-23 | Vendedor | ver mis ventas, saldo y liquidaciones | saber cuánto me deben | Panel | Hecha (liquidación simulada) |
| HU-24 | Administrador | aprobar o rechazar solicitudes con motivo | controlar quién vende | Administración | Hecha |
| HU-25 | Administrador | verificar tiendas, pausarlas y moderar reseñas y preguntas | proteger a los compradores | Administración | Hecha |
| HU-26 | Administrador | pausar envíos, registrar incidentes y ajustar el calendario | operar la logística | Administración | Hecha |
| HU-27 | Administrador | consultar una bitácora que no se pueda editar | auditar | Administración | Hecha |
| HU-28 | Administrador | ejecutar reembolsos y registrar liquidaciones | cerrar el ciclo del dinero | Administración | Hecha (simulado) |
| HU-29 | Cliente | activar un segundo factor | proteger mi cuenta | Seguridad | Hecha |
| HU-30 | Cliente | enterarme si un favorito baja de precio o vuelve a haber | comprarlo a tiempo | Notificaciones | Hecha (solo en el sitio) |
| HU-31 | Visitante | encontrar productos aunque escriba sin acentos o con un error | no perder tiempo | Catálogo | Hecha |
| HU-32 | Visitante | instalar el sitio en mi celular | abrirlo como una aplicación | Navegación | Hecha |

## 11. Estado actual de la implementación

| Elemento | Estado |
| --- | --- |
| Pantallas de compra (inicio, tienda, producto, carrito, pago y confirmación) | Listas, conectadas a datos reales |
| Cuenta del comprador, acceso y recuperación de contraseña | Listas |
| Alta de vendedor (3 pasos), panel del vendedor y del administrador, pedidos y *Mi negocio* | Listas |
| Finanzas del vendedor y paneles del administrador (ventas, saldo, cola de revisión, disputas, liquidaciones) | Conectados a datos reales (las liquidaciones son simuladas) |
| Cupones de tienda y envío por tienda | Listos en el pago simulado y en el de Stripe (este último sin probar con claves de prueba; ver OM-ERS-01, NI-09) |
| Seguridad | Límite de peticiones, segundo factor opcional, roles y secretos protegidos en la base, webhook atómico y revisión de dependencias en CI |
| Navegación y buscadores | Mapa del sitio, metadatos por idioma, sitio instalable y búsqueda tolerante |
| Fecha estimada de entrega por tienda | Lista: se calcula con el horario y festivos del calendario de entregas |
| Carrito guardado en la base de datos | Listo |
| Rediseño editorial con carrusel 3D | Publicado el 27/12/2026 (sustituye al estilo visual «Nexo») |
| Mejoras de rendimiento y observabilidad | Publicadas el 27/12/2026 (ver OM-ARQ-01, sección 10) |
| Catálogo de ejemplo (ofertas, segunda mano y fotos) | Publicado el 28/12/2026 |
| Velocidad del carrusel en celular y correcciones de la confirmación de compra | Publicadas el 28/12/2026 |
| Textos en inglés | Parciales: nueve secciones viven en `src/messages/*.json`; el resto sigue en el propio componente (ver [OM-ARQ-01](OM-ARQ-01-Arquitectura.md) §5) |

## 12. Supuestos

- Las personas usuarias tienen acceso a internet y a un correo electrónico.
- Todo vendedor es revisado y aprobado por un administrador antes de publicar.
- La plataforma opera en México y su moneda base es el peso mexicano.
- El porcentaje de comisión lo define el administrador (`app_settings.commission_bps`, 3 % por defecto) y puede cambiar.

## 13. Glosario

| Término | Qué significa |
| --- | --- |
| Marketplace | Sitio donde venden varios vendedores, no solo uno |
| Tienda o negocio | Espacio de un vendedor dentro de Omnara, con su página pública |
| Pasarela de pago | Servicio seguro que cobra con tarjeta (Stripe). El sitio nunca guarda datos de tarjeta |
| Comisión | Porcentaje de cada venta que Omnara se queda (3 % por defecto) |
| Panel | Conjunto de pantallas de trabajo del vendedor o del administrador |
| Pedido y envío | Un pedido es la compra completa; si incluye varias tiendas se divide en varios envíos, uno por tienda |
| Modo demostración | Pedidos creados y seguidos sin cobrar ni enviar nada físico |
| RLS | *Row Level Security*: reglas en la base de datos que deciden qué filas puede ver o cambiar cada usuario |
