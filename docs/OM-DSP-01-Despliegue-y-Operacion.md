# OMNARA

### Despliegue y operación · Versión 1.2

| Responsable elaboración | Responsable aprobación | Fecha | Versión |
| --- | --- | --- | --- |
| Juan Pablo Mercado | NA (No aplica) | 27/12/2026 | 1.2 |

## 1. Entornos

| Entorno | Dónde | Cómo se actualiza |
| --- | --- | --- |
| Producción | Vercel, proyecto `omnara-ecommerce` (https://omnara-ecommerce.vercel.app, también en `omnara.vanguarddevsec.com`), funciones en `pdx1` | Cada push a `main` |
| Vista previa | Vercel, una por rama o *pull request* | Automática |
| Datos | Supabase (Postgres 17, Auth y Storage); proyecto **compartido** con otras aplicaciones (`textiles`, `mediagenda`); Omnara usa el esquema `public` | Migraciones de `supabase/migrations` |
| Local | `npm run dev` en `http://localhost:3000` (redirige a `/es`) | — |

```mermaid
flowchart LR
  GH["GitHub: ramas y pull requests"] --> CI["GitHub Actions: lint, typecheck, pruebas, SQL y dependencias"]
  GH --> V["Vercel: build con Turbopack"]
  V --> APP["Next.js (funciones + CDN)"]
  APP --> SB[("Supabase")]
  PC["pg_cron en Supabase"] -->|"cada 5 min, con secreto"| APP
  STR["Stripe (prueba)"] -->|"webhook firmado"| APP
```

## 2. Requisitos

Node.js 20 o superior (la CI usa 24), npm, un proyecto de Supabase y, opcionalmente, cuentas de Stripe (prueba) y Resend.

## 3. Variables de entorno

Se definen en `.env.local` (ignorado por git) y en Vercel → *Settings → Environment Variables* (Production y Preview). `.env.example` lista las de Supabase, las de Stripe y la de Turnstile.

| Variable | Necesaria para | Sin ella |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Todo lo que lee o escribe datos | La app no arranca |
| `SUPABASE_SERVICE_ROLE_KEY` | **Checkout** (pedido simulado y cotización de Stripe), webhook, confirmación de invitados, envío de correos. **Solo servidor**, también en local | No se puede pagar (tampoco en vistas previas sin ella) |
| `STRIPE_SECRET_KEY` | Pago con Stripe; debe ser `sk_test_…` o `rk_test_…` | Se usa el pago simulado |
| `STRIPE_WEBHOOK_SECRET` | Verificar la firma del webhook | No se crean pedidos de Stripe |
| `RESEND_API_KEY`, `EMAIL_FROM` | Enviar correos | Los correos quedan en cola y `/admin/correos` lo avisa |
| `CRON_SECRET` | Proteger `/api/cron/send-emails` | El envío programado no corre |
| `NEXT_PUBLIC_SITE_URL` | Enlaces de los correos, URL canónicas, mapa del sitio y regreso del pago | Se usa `https://omnara-ecommerce.vercel.app` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (opcional) | Anti-bots en registro, acceso y recuperación; la clave secreta se configura en Supabase | No se muestra el anti-bots |

## 4. Instalación local

```bash
git clone https://github.com/jp-software-dev/omnara-ecommerce.git
cd omnara-ecommerce
npm install
```

1. Crea `.env.local` con las variables de la §3.
2. **Base de datos:** aplica las migraciones **en orden de nombre de archivo** (`supabase/migrations`, editor SQL o CLI de Supabase) sobre un proyecto vacío. Las del prefijo `20261128…` (Nexo) son aditivas e idempotentes, igual que las de seguridad y avisos (`20261224…` a `20261230…`).
3. Opcional, solo en una base de demostración: `supabase/seed/nexo_sample_catalog.sql` y `supabase/seed/sample_orders.sql`.
4. Webhooks en desarrollo: `stripe listen --forward-to localhost:3000/api/webhooks/stripe` y copia el secreto que imprime a `STRIPE_WEBHOOK_SECRET`.
5. `npm run dev`.
6. **Primer administrador:** regístrate en `/es/signup`, confirma el correo y ejecuta en el editor SQL:

   ```sql
   update public.profiles set role = 'admin' where id = '<tu-user-id>';
   ```
7. **Dar de alta un vendedor:** el estudiante se registra y pide abrir su tienda en `/vender`; el administrador la aprueba en `/admin/solicitudes`. (También se puede crear la tienda directo en `/admin/negocios`.)

> No uses `supabase db push` contra el proyecto existente: los archivos de `20261110…` en adelante tienen marcas de tiempo propias, distintas de las versiones registradas por Supabase, y se intentaría re-aplicar cambios ya presentes. Las migraciones sirven para reconstruir un proyecto nuevo. Ver `supabase/migrations/README.md`.

## 5. Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm run start` | Build de producción y servirlo |
| `npm run lint` | ESLint |
| `npm run typecheck` | Chequeo de tipos |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run e2e` | Pruebas de extremo a extremo (Playwright con el Chrome instalado); nunca crean pedidos |

Tras cambiar el esquema, regenera los tipos (reemplaza `<project-ref>`):

```bash
npx supabase gen types typescript --project-id <project-ref> --schema public > src/lib/supabase/types.ts
```

## 6. Despliegue en Vercel

1. Importa el repositorio en Vercel (integración Git nativa).
2. Carga las variables de la §3 en Production y Preview.
3. `main` publica en producción; cada rama y *pull request* genera una vista previa.
4. Configura en Stripe un endpoint de webhook hacia `https://<tu-dominio>/api/webhooks/stripe` para los eventos `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded` y `charge.dispute.created` y copia su secreto a `STRIPE_WEBHOOK_SECRET`.
5. El *build* usa Turbopack y el de producción lo hace Vercel. La CI ejecuta lint, tipos, pruebas unitarias, pruebas SQL y revisión de dependencias y secretos; el trabajo e2e (que sí hace *build*) se omite mientras no existan las variables `NEXT_PUBLIC_SUPABASE_*` en el repositorio.
6. Producción no tiene claves de Stripe ni de Resend: el pago es simulado y los correos quedan en cola.

## 7. Tareas programadas (`pg_cron`)

| Trabajo | Frecuencia | Qué hace |
| --- | --- | --- |
| `omnara-advance-shipments` | 5 min | Aplica los pasos de envío vencidos |
| `omnara-shipment-reminders` | 30 min | Crea recordatorios de confirmar entrega (2 y 7 días) |
| `omnara-send-emails` | 5 min | Si hay correos pendientes, llama a `/api/cron/send-emails` |

**Activar el envío programado de correos:**

1. Genera un valor largo y aleatorio (`openssl rand -hex 32`) y guárdalo como `CRON_SECRET` en Vercel; vuelve a desplegar.
2. Guarda el **mismo valor** en Supabase Vault:

   ```sql
   select vault.create_secret('<el mismo valor>', 'omnara_cron_secret');
   ```
3. En `/admin/correos`, «Envío programado» debe decir que está activo. Los correos que fallan 5 veces quedan como `failed` y se pueden reintentar.

El trabajo no hace nada hasta que exista el secreto, así que es seguro dejarlo instalado.

## 8. Correo con Resend

1. Crea una cuenta en resend.com y una API Key con permiso de envío (`RESEND_API_KEY`).
2. Elige el remitente (`EMAIL_FROM`): para probar, `Omnara <onboarding@resend.dev>` (normalmente solo entrega al correo de tu cuenta de Resend); para clientes reales, un dominio propio verificado (SPF y DKIM).
3. Pon las variables en `.env.local` y en Vercel, y vuelve a desplegar.
4. En `/admin/correos` verifica que diga que el correo está configurado y haz un pedido de prueba.

Cada correo incluye un aviso de que Omnara es un proyecto de demostración.

## 9. Modo demostración

- **Pago simulado:** sin `STRIPE_SECRET_KEY` y con `app_settings.demo_payments_enabled = true`, el checkout muestra el aviso «Pago simulado» y crea pedidos `DEMO-XXXXXXXX`. Límite: 5 por comprador y 60 en total por hora, más 5 por visitante (IP) por hora.
- Para apagarlo: `update public.app_settings set demo_payments_enabled = false;`
- Poner una clave de Stripe de prueba cambia el checkout a Stripe (tarjeta `4242 4242 4242 4242`, cualquier fecha futura y CVC).
- Comisión: `app_settings.commission_bps` (300 = 3 %).

## 10. Operación y mantenimiento

| Tarea | Cómo |
| --- | --- |
| Revisar la cola de correos | `/admin/correos` (pendientes, enviados, fallidos, reintentar) |
| Ver o pausar un envío | `/admin/envios` |
| Cambiar horario o festivos de entrega | `/admin/calendario` |
| Revisar quién hizo qué | `/admin/bitacora` |
| Tipo de cambio y umbral de envío gratis | Tabla `app_settings` |
| Usuario que perdió su segundo factor | Eliminar el factor del usuario desde el panel de Supabase |
| Dependencias | Dependabot abre *pull requests* semanales (npm y acciones) |
| Errores en producción | `[locale]/error.tsx` muestra un `digest` que se busca en los logs de Vercel (el plan Hobby los conserva 1 hora y no admite *drains*) |
| Verificar reglas de base de datos | La CI corre `supabase/tests/*.sql` sobre una base desechable (`supabase/ci/run-sql-tests.sh`). A mano, se puede pegar un archivo completo en el editor SQL: se revierte siempre |
| Actualizar dependencias | `npm ci` usa un *lockfile* con `@emnapi/core` y `@emnapi/runtime` fijados para funcionar en Linux |

## 11. Problemas frecuentes

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| La app no arranca | Faltan `NEXT_PUBLIC_SUPABASE_*` | Completa `.env.local` |
| «Stripe key must be a test key» | La clave no es de prueba | Usa `sk_test_…`/`rk_test_…` o déjala vacía para el pago simulado |
| Pago hecho, pedido no aparece | Webhook sin configurar o secreto distinto | Revisa el endpoint y `STRIPE_WEBHOOK_SECRET`; la confirmación reintenta 5 veces |
| Correos sin enviar | Falta `RESEND_API_KEY`/`EMAIL_FROM` o el secreto del cron | Ver §7 y §8 |
| «Demasiados intentos» al pagar | Límite de peticiones por visitante | Esperar unos minutos |
| El envío no avanza | `pg_cron` inactivo o el envío está en pausa | Ver `/admin/envios`; abrir el pedido aplica los pasos vencidos |
| «Más vendidos» vacío o cupones que no validan | Falta la clave de servicio o la función | Ahora se resuelven con funciones SQL; revisa que las migraciones estén aplicadas |

## Monitoreo de rendimiento

- **Velocidad de usuarios reales:** se consulta en Vercel, en *Speed Insights* del proyecto. El componente solo se carga cuando el sitio corre en Vercel.
- **Trazas:** OpenTelemetry se registra en `src/instrumentation.ts`. Para conservarlas hace falta una integración de observabilidad.
