# OMNARA

### Planteamiento del problema

| | |
| --- | --- |
| **AUTOR** | Juan Pablo Mercado |
| **VERSIÓN** | 1.2 (27/12/2026) |

## 1. Contexto

El comercio electrónico en México crece, pero quien quiere **vender poco** (un negocio pequeño o una persona con artículos usados) enfrenta barreras para montar y operar una tienda propia: cobrar con tarjeta, dar seguimiento a los envíos, generar confianza en desconocidos y atender devoluciones. Quien quiere **comprar** debe visitar varios sitios, repetir datos y pagos, y decidir con poca información, sobre todo con artículos de segunda mano.

Mercado Libre muestra el camino que siguen estas plataformas: primero reúne a compradores y vendedores, luego resuelve el pago, después la entrega y la confianza (ver `docs/EVOLUCION_EMPRESA_DIGITAL.md`). Omnara recorre una versión pequeña de ese camino como proyecto de demostración.

## 2. Problemas identificados

| N.º | Problema habitual | Quién lo sufre | Cómo lo resuelve Omnara |
| --- | --- | --- | --- |
| P1 | Para comprar en varias tiendas hay que visitar varios sitios y pagar varias veces | Comprador | Un solo carrito y un solo pago; cada tienda prepara su paquete y cada paquete tiene su seguimiento |
| P2 | No es fácil saber quién vende ni si se puede confiar | Comprador | Cada producto muestra la tienda, su tipo (profesional o particular), si está verificada, su ubicación y sus calificaciones |
| P3 | Los productos de segunda mano traen poca información | Comprador | Etiqueta de condición (nuevo o segunda mano), nota sobre el estado, fotos y políticas visibles antes de pagar |
| P4 | Los negocios pequeños y las personas no tienen cómo montar una tienda ni cobrar | Vendedor | Abren su tienda con la misma cuenta de comprador, después de una revisión, con una comisión clara |
| P5 | Comparar precios entre vendedores toma tiempo | Comprador | Comparador de hasta 4 productos y sección «mismo artículo en otros negocios» |
| P6 | Las dudas y devoluciones no tienen un canal claro | Ambos | Preguntas públicas y devoluciones por artículo, con conversación, fotos y revisión de Omnara |
| P7 | El carrito se pierde al cambiar de dispositivo | Comprador | Carrito guardado por cuenta en la base de datos, fusionado con el de invitado al iniciar sesión |
| P8 | No hay control ni registro de lo que pasa en la plataforma | Administrador | Revisión de vendedores, moderación, disputas y bitácora que no se puede editar |
| P9 | Los datos personales se exponen o no se pueden controlar | Todos | RLS en la base de datos, contraseñas revisadas contra filtraciones, segundo factor opcional, límite de peticiones, descarga de datos y solicitud de eliminación |

## 3. Planteamiento

> ¿Cómo permitir que compradores y vendedores independientes (negocios y particulares) se encuentren en un mismo sitio, con una compra sencilla de un solo pago, información suficiente para confiar y herramientas para operar y supervisar la plataforma, sin depender de infraestructura propia?

## 4. Por qué es necesario

- **Confianza:** hace visible quién vende, qué opinan otros y cuáles son las reglas de cada tienda.
- **Comodidad:** un pedido, un pago, varios paquetes.
- **Oportunidad:** canal de venta con reglas y costos claros para quien no puede costear una tienda propia.
- **Control:** el equipo administrador puede intervenir y deja registro de sus acciones.

## 5. Alcance de la solución

La solución cubre el ciclo completo (descubrir → comprar → pagar → seguir el envío → recibir → reseñar o devolver) y la operación (alta de vendedores, inventario, cupones, liquidaciones simuladas, moderación y auditoría). Lo que no cubre se declara en [OM-IGS-01](OM-IGS-01-Informe-General-del-Sistema.md) §3 y [OM-ERS-01](OM-ERS-01-Requisitos.md) §6.

## 6. Restricciones

| Restricción | Efecto |
| --- | --- |
| Proyecto de demostración sin cuentas comerciales | Stripe solo en modo de prueba; modo demostración sin cobro ni envío reales |
| Un único proyecto de Supabase compartido con otras aplicaciones (`textiles`, `mediagenda`) | Omnara usa el esquema `public`; sus migraciones se versionan aparte (ver [OM-DSP-01](OM-DSP-01-Despliegue-y-Operacion.md)) |
| Plan gratuito de Vercel | Logs de 1 hora y sin *drains*; las tareas programadas viven en la base (`pg_cron`) |
| Solo México | Restricción de dirección y disparador en pedidos |

## 7. Criterios de éxito

1. Un carrito con productos de dos tiendas se paga una vez y genera un envío por tienda.
2. Cada rol ve únicamente sus pantallas y sus datos, comprobado a nivel de base de datos.
3. Un vendedor aprobado publica un producto y atiende un pedido sin ayuda técnica.
4. Un comprador abre una devolución, conversa con la tienda y puede escalarla.
5. Las pruebas unitarias, el análisis estático y el chequeo de tipos pasan en cada *pull request*.
