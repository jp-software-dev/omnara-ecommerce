# OMNARA

### Especificación de la API · Versión 1.1

| Responsable elaboración | Responsable aprobación | Fecha | Versión |
| --- | --- | --- | --- |
| Juan Pablo Mercado | NA (No aplica) | 26/12/2026 | 1.1 |

Omnara **no expone una API REST general**. Sus interfaces son tres: (1) cinco rutas HTTP, (2) **Server Actions** que usa la propia interfaz y (3) **funciones SQL** (`rpc`) que las acciones y el navegador llaman a través de Supabase. Solo las rutas HTTP son interfaces externas estables; las acciones y las funciones se documentan para quien mantiene el código.

## 1. Convenciones

- Todas las rutas de páginas llevan prefijo de idioma (`/es/...`, `/en/...`); las rutas `/api/*` **no**.
- Las acciones devuelven un objeto de resultado (éxito o mensaje de error) y validan la entrada con zod antes de tocar la base.
- Los permisos los decide la base de datos (RLS y funciones `SECURITY DEFINER`); una acción no filtra por rol por su cuenta.
- Dinero en centavos; texto bilingüe como `{es, en}`.

## 2. Rutas HTTP

| Ruta | Método | Entrada | Respuesta | Autenticación |
| --- | --- | --- | --- | --- |
| `/api/webhooks/stripe` | POST | Evento de Stripe (cuerpo crudo) y cabecera `stripe-signature` | `200` procesado o repetido (idempotente); `400` firma inválida | Firma con `STRIPE_WEBHOOK_SECRET`. Procesa `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded` y `charge.dispute.created` |
| `/api/cron/send-emails` | GET, POST | Cabecera `Authorization: Bearer <CRON_SECRET>` | JSON con el resultado de procesar hasta 50 correos; `401` secreto incorrecto; `503` si `CRON_SECRET` no está configurado; `500` si falla el proceso | `CRON_SECRET`, comparado en tiempo constante |
| `/api/account/export` | GET | — | JSON descargable con los datos del usuario; `401` sin sesión | Sesión |
| `/api/orders/[id]/ticket` | GET | Id del pedido (y token para invitados) | PDF del comprobante; `404` si no existe o no es suyo | Dueño del pedido o token |
| `/api/reports/fulfillment` | GET | `days` (1–365, por defecto 30) y `tipo` (`resumen`, `vendedores`, `devoluciones`) | CSV; `400` entrada inválida; `404` sin datos o sin permiso | Sesión; `fulfillment_analytics` decide el alcance (administrador todo, vendedor lo suyo) |

### 2.1 Webhook de Stripe: efectos

1. Verifica la firma. 2. Si el pago aún no está confirmado, espera a `async_payment_succeeded`. 3. Llama a `place_stripe_checkout` (o `place_stripe_order`), que en **una sola transacción** crea pedido, líneas y totales por paquete, descuenta existencias, registra `sale` y cuenta el cupón; si algo falla no queda nada a medias y Stripe reintenta. 4. Un pago repetido devuelve el mismo pedido. 5. Un reembolso total marca el pedido como `refunded`; las disputas quedan registradas en `stripe_events`.

## 3. Server Actions

### 3.1 Tienda
| Archivo | Acciones |
| --- | --- |
| `(shop)/carrito/actions.ts` | `getCurrentVariants`, `getCartItemsByVariant` (datos públicos para el aviso de cambios y la sincronización) |
| `(shop)/checkout/actions.ts` | `getCheckoutContext`, `getStoreShippingInfo` (costo y ventana de entrega por tienda), `previewPromoCode`, `createCheckoutSession` |
| `(shop)/checkout/confirmacion/actions.ts` | `getOrderBySessionId` (el `session_id` de Stripe es prueba de propiedad), `getDemoOrder` (con `demo_token`) |
| `(shop)/contacto/actions.ts` | `sendContactMessage` (campo trampa + `submit_contact_message`) |
| `(shop)/producto/[slug]/qa-actions.ts` | `askQuestion`, `answerQuestion` |
| `(shop)/vender/actions.ts` | `submitSellerApplication` (formulario de tres pasos) |
| `actions/auth.ts`, `actions/password.ts` | Registro, inicio y cierre de sesión, recuperación y cambio de contraseña (con revisión de contraseñas filtradas) |
| `actions/follow.ts` | Seguir y dejar de seguir una tienda |

### 3.2 Cuenta del cliente
| Archivo | Acciones |
| --- | --- |
| `(account)/cuenta/pedidos/actions.ts` | `confirmDelivery`, `cancelShipment`, `rateShipment` |
| `(account)/cuenta/devoluciones/actions.ts` | `requestReturn`, `escalateReturn`, `postReturnMessage` |
| `(account)/cuenta/direcciones/actions.ts` | `saveAddress`, `setDefaultAddress`, `deleteAddress` |
| `(account)/cuenta/privacidad/actions.ts` | `requestAccountDeletion` |

### 3.3 Panel (administrador y vendedor)
| Archivo | Acciones |
| --- | --- |
| `(admin)/admin/actions.ts` | **Productos:** `createProduct`, `updateProduct`, `deleteProduct`, `addVariant`, `deleteVariant`, `addProductImage`, `deleteProductImage`, `makeImagePrimary`, `adjustStock`. **Pedidos:** `updateOrderStatus` (solo admin), `updateOrderTracking`, `markPreparing`, `shipMyItems`. **Vendedores:** `approveApplication`, `rejectApplication`. **Devoluciones:** `decideReturn`, `resolveReturn`, `refundReturn`, `restockReturnedItem`. **Moderación:** `moderateReview`, `moderateQuestion`. **Correos y datos:** `processEmailsNow`, `retryFailedEmails`, `resolveDataRequest`, `markMessageRead`. **Cupones:** `createPromoCode`, `createStoreCoupon`, `setStoreCouponActive`. **Usuarios y tiendas:** `updateUserRole`, `createBusiness`, `updateBusiness`, `updateMyBusiness` |
| `(admin)/admin/mi-negocio/actions.ts` | `updateMyBusinessProfile` (marca y políticas de la propia tienda) |
| `(admin)/admin/envios/actions.ts` | `setShipmentHold`, `forceNextStep`, `addShipmentIncident` |
| `(admin)/admin/calendario/actions.ts` | `updateCalendar`, `addHoliday`, `deleteHoliday`, `updateStepRule` |
| `(admin)/admin/pagos/actions.ts` | `createPayout` |

## 4. Funciones SQL (`supabase.rpc`)

Firma resumida y quién puede llamarla. «Dueño» significa que la función comprueba que `auth.uid()` es quien corresponde; «admin» es `private.is_admin()`.

| Función | Para qué | Quién |
| --- | --- | --- |
| `save_my_cart(p_items)` | Reemplaza las líneas del carrito guardado; máx. 50; recorta al stock y omite variantes agotadas o inactivas | Sesión (*security invoker*) |
| `validate_promo_code(code, total)` | Valida un código global | Cualquiera |
| `validate_coupon(code, lines)` | Valida primero un código global y, si no existe, un cupón de tienda sobre el subtotal de esa tienda | Cualquiera |
| `server_place_demo_order(client, user, items, currency, email, promo, ship)` | Aplica el límite por visitante (5 por hora) y ejecuta `place_demo_order` | Solo `service_role` |
| `server_create_checkout_quote(client, items, currency, promo)` | Límite por visitante (30 cada 10 min) y cotización para Stripe | Solo `service_role` |
| `place_demo_order(items, currency, email, promo, ship)` | Pedido de demostración: recalcula precios, envío por tienda, cupón, stock y moneda | Sin ejecución desde el navegador |
| `create_checkout_quote(items, currency, promo)` | Precios, envío por tienda y cupón; guarda la cotización | Sin ejecución desde el navegador |
| `place_stripe_order`, `place_stripe_checkout` | Crear el pedido pagado de Stripe de forma atómica | Solo `service_role` |
| `admin_order_payment_intent(order)` | Identificador de pago para reembolsar | Admin |
| `get_demo_order(id, token)` | Lee un pedido demo con su token | Invitado con token o dueño |
| `shipping_schedule()` | Horario, festivos y reglas de pasos (no sensible) | Público |
| `order_tracking`, `shipment_timeline`, `advance_order_shipments` | Seguimiento y avance perezoso | Comprador o invitado con token |
| `confirm_delivery`, `cancel_shipment`, `rate_shipment` | Cierre, cancelación y calificación del envío | Comprador o invitado con token |
| `vendor_mark_preparing`, `vendor_ship_items` | Pasos del vendedor | Vendedor del envío o artículo |
| `admin_set_hold`, `admin_force_next_step`, `admin_add_incident` | Operación de envíos | Admin |
| `request_return`, `escalate_return`, `add_return_message` | Devolución del lado del comprador | Comprador (el hilo también vendedor y admin) |
| `decide_return`, `restock_returned_item` | Decisión y reposición | Vendedor del artículo; la reposición también admin |
| `admin_resolve_return`, `mark_return_refunded` | Resolución y reembolso | Admin |
| `approve_seller_application(id, slug)`, `reject_seller_application(id, reason)` | Aprobar crea la tienda con tipo, ciudad y estado, promueve al usuario y cierra la solicitud | Admin |
| `seller_balance`, `seller_sales_by_day(vendor, days)` | Saldo y ventas por día | Vendedor (lo suyo) o admin |
| `create_simulated_payout` | Asiento de liquidación simulada | Admin |
| `ask_question`, `answer_question`, `moderate_question`, `moderate_review` | Preguntas y moderación | Cliente / vendedor / admin |
| `submit_contact_message` | Única vía para escribir mensajes de contacto | Público, con límites |
| `request_account_deletion`, `resolve_data_request` | Solicitudes de eliminación | Titular / admin |
| `my_notifications`, `my_unread_notification_count`, `mark_notifications_read` | Avisos dentro del sitio | Su dueño |
| `business_followers_count` | Seguidores de una tienda (conteo público) | Público |
| `best_selling_product_ids` | Ranking de más vendidos | Público |
| `fulfillment_analytics(p_days)` | Reporte de cumplimiento | Admin (todo) o vendedor (lo suyo) |
| `order_ticket`, `order_ticket_for_email` | Comprobante; la segunda solo `service_role` | Dueño / sistema |
| `email_scheduler_status`, `retry_failed_emails` | Estado del envío programado y reintentos | Admin |
| `admin_list_users` | Usuarios con correo | Admin |

## 5. Contratos de datos relevantes

**Línea de carrito guardada** (`save_my_cart`): `{ "variant_id": uuid, "quantity": int }`.

**Línea para validar un cupón** (`validate_coupon`): `{ "vendor_id": uuid|null, "amount_mxn": int }` por línea; devuelve `{ valid, reason, discount_cents, … }`. Los motivos de rechazo incluyen `not_found`.

**Ventana de entrega por tienda** (`getStoreShippingInfo`): `{ costMxnCents: number|null, earliestIso, latestIso }`; `null` en el costo significa tarifa general.

## 6. Errores

- Las acciones devuelven un mensaje legible; los errores inesperados llegan a `[locale]/error.tsx` (con `digest` que coincide con el log del servidor) o a `global-error.tsx`.
- Las funciones SQL lanzan excepciones con mensajes como `Not allowed`, `Not signed in`, `Invalid items` o `Too many requests`, que la acción traduce.
