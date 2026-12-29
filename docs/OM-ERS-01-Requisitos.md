# OMNARA

### Especificación de requisitos

| | |
| --- | --- |
| **AUTOR** | Juan Pablo Mercado |
| **VERSIÓN** | 1.3 (28/12/2026) |

Convenciones: **RF** requisito funcional, **RNF** no funcional, **RN** regla de negocio. Prioridad: **A** alta, **M** media. Todos los requisitos listados están implementados salvo los de la §6.

## 1. Requisitos funcionales

### 1.1 Catálogo y tiendas
| ID | Requisito | Pri. |
| --- | --- | --- |
| RF-01 | El sistema ofrece cinco categorías (ropa, calzado, electrónica, accesorios, hogar) con atributos propios por categoría | A |
| RF-02 | Cada producto tiene variantes (SKU, talla, color, precio propio, existencias), imágenes con portada, condición (`new`/`used`), nota de estado y precio de referencia opcional | A |
| RF-03 | Solo los productos `active` de tiendas activas son visibles al público | A |
| RF-04 | Búsqueda por producto o por nombre de tienda que ignora acentos, tolera un error de dedo (palabras de 4 letras o más) y exige todas las palabras; filtros por color, talla, género y vendedor con su conteo, y orden | A |
| RF-05 | Comparador de hasta 4 productos y sección «mismo artículo en otros negocios» por código de modelo | M |
| RF-06 | Cada tienda tiene página pública con logo, banner, lema, tipo, ciudad, sello de verificación, calificación, seguidores y políticas | A |
| RF-07 | El cliente puede guardar favoritos y seguir tiendas | M |
| RF-08 | Pausar una tienda oculta su página y sus productos de inicio, categorías, búsqueda y más vendidos | A |

### 1.2 Carrito, checkout y pago
| ID | Requisito | Pri. |
| --- | --- | --- |
| RF-09 | El carrito se agrupa por vendedor y limita cada línea a las existencias | A |
| RF-10 | Con sesión, el carrito se guarda en la base de datos (uno por usuario) y se fusiona con el de invitado al iniciar sesión | A |
| RF-11 | El carrito y el checkout avisan si cambió el precio, las existencias o la disponibilidad desde que se agregó, y ofrecen actualizarlo | A |
| RF-12 | Se puede comprar como invitado (solo correo) o con sesión; hay direcciones guardadas (máximo 10) | A |
| RF-13 | El envío se cobra por paquete: tarifa de la tienda o la general, gratis si esa parte del carrito alcanza el umbral | A |
| RF-14 | El checkout muestra la fecha estimada de entrega de cada paquete, calculada con el horario, los festivos y las reglas de pasos | M |
| RF-15 | Se aceptan cupones de la plataforma y cupones de tienda (estos descuentan solo el subtotal de su tienda), igual en el pago simulado y en Stripe | A |
| RF-16 | El pago se hace con Stripe Checkout (modo de prueba) o, sin clave y con demostración activa, con un pedido simulado | A |
| RF-17 | Un pedido pagado crea un envío por tienda; la plataforma también tiene envío para sus propios productos | A |
| RF-18 | Existen la moneda MXN y USD con una sola tasa de cambio, la misma para lo que se muestra y lo que se cobra | A |

### 1.3 Pedidos y envíos
| ID | Requisito | Pri. |
| --- | --- | --- |
| RF-19 | El envío avanza por `confirmed → preparing → shipped → in_transit → arrived_state → out_for_delivery → delivered → completed` según el calendario | A |
| RF-20 | Solo el cliente (o el invitado con token) cierra el envío al confirmar la entrega | A |
| RF-21 | Se puede cancelar mientras el envío esté `confirmed` o `preparing`; las existencias vuelven | A |
| RF-22 | El administrador puede pausar, forzar el siguiente paso y registrar incidentes; un retraso suma tiempo a los pasos siguientes | M |
| RF-23 | Se genera un comprobante (pantalla, correo y PDF) por pedido | M |
| RF-24 | El cliente califica el envío (1–5) una sola vez, con el envío cerrado | M |
| RF-25 | Solo se entrega en México | A |

### 1.4 Posventa
| ID | Requisito | Pri. |
| --- | --- | --- |
| RF-26 | Solo quien recibió el producto puede reseñarlo; una reseña por cliente y producto; la marca verificada la calcula la base | A |
| RF-27 | Las preguntas al vendedor son públicas (máximo 5 por hora por persona); responden el vendedor o un administrador | M |
| RF-28 | Devoluciones por artículo: solicitud, decisión del vendedor, escalamiento y resolución del administrador, reembolso y reposición al inventario | A |
| RF-29 | Las devoluciones tienen un hilo de mensajes con adjuntos (JPG/PNG/WebP, hasta 3 MB) | M |
| RF-30 | Existe un formulario de contacto que llega a una bandeja del administrador | M |

### 1.5 Vendedores
| ID | Requisito | Pri. |
| --- | --- | --- |
| RF-31 | Cualquier cliente puede solicitar vender (perfil profesional o particular) con documento de identidad | A |
| RF-32 | Un administrador aprueba (crea la tienda y promueve al usuario en una transacción) o rechaza con motivo | A |
| RF-33 | El vendedor gestiona su negocio (marca, políticas de envío y devolución), productos, inventario y cupones | A |
| RF-34 | El vendedor marca «preparando» y consulta la línea de tiempo de sus envíos; el rastreo y las guías son simulados | A |
| RF-35 | El vendedor ve ventas por día, saldo y liquidaciones; la comisión se descuenta de cada partida | A |
| RF-36 | Hay un reporte de cumplimiento con descarga CSV (el vendedor ve solo lo suyo) | M |

### 1.6 Administración
| ID | Requisito | Pri. |
| --- | --- | --- |
| RF-37 | Gestión de usuarios y roles (un administrador no cambia su propio rol) | A |
| RF-38 | Alta, edición, pausa y verificación de tiendas y marca de tienda oficial | A |
| RF-39 | Moderación de reseñas y preguntas (ocultar y restaurar, sin borrar) | A |
| RF-40 | Promociones de la plataforma (porcentaje o monto fijo, mínimo, límite, vencimiento) | M |
| RF-41 | Calendario de entregas editable (horario, días laborales, festivos 2026–2028, tiempo de cada paso) | M |
| RF-42 | Cola de correos con reintentos y estado del envío programado | M |
| RF-43 | Bitácora de cambios hechos por administradores, solo de agregar | A |
| RF-44 | Atención de solicitudes de eliminación de cuenta | M |

### 1.7 Cuenta y notificaciones
| ID | Requisito | Pri. |
| --- | --- | --- |
| RF-45 | Registro, inicio de sesión y recuperación de contraseña por correo | A |
| RF-46 | Descarga de los datos propios en JSON | M |
| RF-47 | Correos en cada hito (pedido, nueva venta, preparando, llegó a tu estado, en reparto, entregado, recordatorios, incidentes, cancelación, devoluciones, decisión de solicitud) | M |
| RF-48 | Campana de avisos dentro del sitio con conteo de no leídos y dos interruptores (avance de pedidos, nuevas ventas) | M |
| RF-49 | Aviso dentro del sitio cuando un favorito baja de precio o vuelve a tener existencias, sin repetirlo mientras siga sin leer | M |
| RF-50 | Segundo factor opcional con aplicación de autenticación (TOTP), activable y desactivable en `/cuenta/seguridad` | M |
| RF-51 | Mapa del sitio, `robots.txt`, URL canónica por idioma, Open Graph y datos estructurados de producto | M |
| RF-52 | El sitio se puede instalar en el celular o la computadora (manifiesto e iconos; no funciona sin conexión) | M |

### 1.8 Presentación del catálogo

| ID | Requisito | Pri. |
| --- | --- | --- |
| RF-53 | La portada y las categorías muestran un carrusel 3D que avanza solo, se puede pausar, arrastrar y recorrer con flechas | M |
| RF-54 | Junto al carrusel se listan los productos del *look* o selección, con precio y enlace a la ficha | M |
| RF-55 | La búsqueda entrega los resultados en páginas de 24 y las categorías muestran 24 con «Ver más» | M |

## 2. Reglas de negocio

| ID | Regla |
| --- | --- |
| RN-01 | Un negocio por dueño; el dueño no puede ser administrador |
| RN-02 | Un vendedor sin negocio no puede crear productos; un negocio con productos no se puede borrar |
| RN-03 | Un carrito con varias tiendas genera un solo pedido con un envío por tienda; la suma de los totales de los envíos es el total del pedido |
| RN-04 | Envío por paquete: tarifa de la tienda (`shipping_cost_mxn_cents`) o la general ($99 MXN); gratis si la parte del carrito del paquete alcanza el umbral (`$1,500 MXN` por defecto) |
| RN-05 | El descuento general se reparte entre paquetes en proporción a su subtotal; el de un cupón de tienda cae por completo en su paquete |
| RN-06 | Un código promocional se devuelve solo si el pedido se reembolsa por completo |
| RN-07 | La comisión de la plataforma es `app_settings.commission_bps` (300 = 3 %) de cada partida enviada |
| RN-08 | El stock se descuenta al pagar y deja un movimiento de inventario; la alerta de stock bajo usa el umbral de la variante (5 por defecto) |
| RN-09 | La devolución se pide por artículo, **dentro de 30 días desde la entrega** y una vez por artículo |
| RN-10 | El reembolso es el precio del artículo menos su parte del descuento; el envío no se reembolsa |
| RN-11 | La reposición al inventario por devolución es una acción explícita y única; la cancelación antes del envío sí repone automáticamente |
| RN-12 | Una partida con devolución abierta o reembolsada no se liquida, y nunca se liquida dos veces |
| RN-13 | Solo un administrador cambia el estado general de un pedido, el rol de un usuario o la verificación de una tienda |
| RN-14 | El vendedor marca solo sus artículos; el pedido pasa a enviado cuando no queda nada pendiente |
| RN-15 | Los precios, envío, descuentos, reembolsos y la conversión de moneda se recalculan siempre en el servidor |

## 3. Requisitos no funcionales

### 3.1 Seguridad
| ID | Requisito | Cómo se cumple |
| --- | --- | --- |
| RNF-01 | Aislamiento por rol a nivel de datos | RLS en todas las tablas; las escrituras sensibles pasan por funciones `SECURITY DEFINER` que verifican quién llama |
| RNF-02 | Ningún cobro real | El cliente de Stripe rechaza claves que no sean `sk_test_`/`rk_test_` |
| RNF-03 | Webhook confiable | Firma verificada; el pedido se crea en una sola transacción y una vez por `stripe_payment_intent_id`; los eventos quedan en `stripe_events` |
| RNF-04 | Validación de entrada | zod en el servidor (productos, negocios, cupones, variantes, direcciones, devoluciones, preguntas, contacto, solicitudes) |
| RNF-05 | Contraseñas no filtradas | Consulta k-anónima a Have I Been Pwned (envía solo 5 caracteres del hash); no bloquea si el servicio cae |
| RNF-06 | Abuso | Contacto limitado a 3 por correo y 40 en total por hora, más campo trampa; preguntas a 5 por hora; por visitante (hash de la IP), 5 pedidos simulados por hora y 30 cotizaciones de Stripe cada 10 minutos; anti-bots Cloudflare Turnstile opcional en registro, acceso y recuperación |
| RNF-07 | Cabeceras | CSP (con `upgrade-insecure-requests`), HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` y `Cross-Origin-Resource-Policy` en `next.config.ts` |
| RNF-08 | Archivos | `product-images` (5 MB, tipos limitados, cada vendedor en su carpeta); `seller-documents` y `return-attachments` privados |
| RNF-09 | Mínimo privilegio | La clave de servicio se usa en pocos lugares acotados (ver [OM-ARQ-01](OM-ARQ-01-Arquitectura.md) §6) |
| RNF-10 | Auditoría | Bitácora de administradores de solo agregar, sin copiar datos personales |
| RNF-19 | Escalada de privilegios | Solo un administrador cambia un rol o destaca un producto (disparadores en la base) |
| RNF-20 | Secretos del pedido | `demo_token` y `stripe_payment_intent_id` sin permiso de lectura para usuarios; el identificador de pago se obtiene con `admin_order_payment_intent` |
| RNF-21 | Sesiones | Al restablecer la contraseña se cierran las demás sesiones; quien activa el segundo factor lo necesita para ejercer como administrador o vendedor |
| RNF-22 | Cadena de suministro | CI con `npm audit`, revisión del *lockfile*, búsqueda de secretos (gitleaks) y SBOM; acciones fijadas por hash y Dependabot semanal |

### 3.2 Calidad, rendimiento y operación
| ID | Requisito | Cómo se cumple |
| --- | --- | --- |
| RNF-11 | Accesibilidad WCAG 2.1 AA | Escaneo automático con axe-core sobre las páginas públicas y reducción de movimiento |
| RNF-12 | Adaptable a celular y computadora | Tailwind responsive; solo tema claro |
| RNF-13 | Rendimiento de lectura | Lecturas públicas con caché de datos (`unstable_cache`, etiqueta `catalog`) sobre un cliente sin cookies |
| RNF-14 | Idiomas | Español (por defecto) e inglés con prefijo de URL siempre presente |
| RNF-15 | Repetibilidad | Todo el esquema versionado en `supabase/migrations`; las migraciones de Nexo son aditivas e idempotentes |
| RNF-16 | Integración continua | `lint`, `typecheck`, pruebas unitarias, pruebas SQL sobre una base desechable y revisión de dependencias en cada *pull request* |
| RNF-17 | Tolerancia a fallas de terceros | Los correos se encolan y se reintentan (5 intentos con espera creciente y clave de idempotencia); las funciones de notificación nunca bloquean la operación que las origina |
| RNF-18 | Dinero | Enteros en centavos, nunca decimales |
| RNF-23 | Tiempos de espera | Las llamadas del servidor a servicios externos se cortan (Supabase 10 s) |
| RNF-24 | Observabilidad | Trazas con OpenTelemetry y medición de velocidad de usuarios reales sin cookies |
| RNF-25 | Carga percibida | Esqueletos de carga y favoritos con respuesta inmediata |

## 4. Interfaces externas

| Sistema | Uso | Dependencia |
| --- | --- | --- |
| Supabase | Base de datos, autenticación, almacenamiento | Obligatoria |
| Stripe | Cobro con tarjeta y reembolsos (prueba) | Opcional (sin ella, pago simulado) |
| Resend | Envío de correos | Opcional (sin ella, los correos quedan en cola) |
| Have I Been Pwned | Revisión de contraseñas | Opcional (falla abierta) |
| Vercel | Hospedaje y despliegue | Obligatoria en producción |

## 5. Restricciones y supuestos

Ver [OM-PP-01](OM-PP-01-Planteamiento-del-Problema.md) §6 y [OM-IGS-01](OM-IGS-01-Informe-General-del-Sistema.md) §12.

## 6. Requisitos no implementados (límites declarados)

| ID | Requisito | Motivo |
| --- | --- | --- |
| NI-01 | Cobro real y reparto del dinero entre vendedores | Requiere Stripe Connect y alta de cada vendedor |
| NI-02 | Guías y tarifas reales de paquetería | Requiere contrato y API de una paquetería |
| NI-03 | Factura fiscal | El comprobante es de ejemplo |
| NI-04 | Envíos fuera de México | Fuera de alcance |
| NI-05 | Chat en tiempo real | Se sustituye por preguntas públicas y mensajes por devolución |
| NI-06 | Ventana de devolución configurable por tienda | El campo `return_window_days` (por defecto 30) se muestra en la tienda, pero `request_return` aplica 30 días desde la entrega para todos |
| NI-07 | Pruebas e2e en CI | El trabajo existe pero se omite: faltan las variables del repositorio de Supabase. Las pruebas con sesión necesitan las cuentas locales y no hay e2e de compra completa |
| NI-08 | Reposición automática por devolución | Decisión de negocio: un artículo devuelto puede llegar dañado |
| NI-09 | Comprobación del pago con Stripe en su modo de prueba | El código y las pruebas SQL están listos, pero producción no tiene claves de Stripe: opera con pago simulado y el flujo real no se ha ejercitado |
| NI-10 | Avisos de favoritos por correo | Solo se avisa dentro del sitio |
| NI-11 | LCP móvil menor a 2.5 s en producción | En producción, después del cambio del 28/12, se midió 3.1 s en inicio y 3.7 s en categoría (ver OM-PRU-01) |
| NI-12 | Reseñas con fotos, Apple Pay, Google Pay, OXXO y SPEI | No implementados |
| NI-13 | Anti-bots activo y bloqueo de contraseñas filtradas de Supabase | Turnstile es opcional y no está configurado; la protección de Supabase requiere el plan Pro (la app ya revisa contraseñas con Have I Been Pwned) |
