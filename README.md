# Omnara — Multi-Vendor Marketplace

![Next.js](https://img.shields.io/badge/next.js-%23000000.svg?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/supabase-%233ECF8E.svg?style=for-the-badge&logo=supabase&logoColor=white)
![Stripe](https://img.shields.io/badge/stripe-%23635BFF.svg?style=for-the-badge&logo=stripe&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2306B6D4.svg?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/vercel-%23000000.svg?style=for-the-badge&logo=vercel&logoColor=white)

**Live demo:** [omnara-ecommerce.vercel.app](https://omnara-ecommerce.vercel.app)

**Omnara** is a Mercado Libre-style marketplace: instead of a single store selling its own inventory, several independent student businesses sell side by side with one catalog, one cart and one payment. Customers browse products from all sellers, pay once, track their order and review what they bought; each business manages its products, inventory and sales from a dashboard limited to its role, and an administrator oversees the whole platform.

It was built as a university project (IUEM — *E-Commerce* and *Software Engineering I*) and is organized around the concepts of those courses: the participants in an e-commerce operation, the platform's core functions, the payment process, the split between front end and back end, and the advantages and challenges of selling online. Those correspondences are explained below.

> **Educational demo project:** Omnara is a teaching project. **No product is real and nothing is sold**: products, prices, businesses, orders, tracking numbers, returns and refunds are sample data that simulate a marketplace. The Stripe client refuses to start with any key that is not a test-mode key, so it can never make a real charge. Use the test card `4242 4242 4242 4242`, any future date and any CVC, and sample data instead of real personal information.

## 🌟 Highlights

* **Multi-vendor marketplace:** businesses submit an application, an administrator approves them, and each one gets a public store, a product and inventory dashboard, and its own orders, returns and statistics.
* **One payment across vendors**, with Stripe and confirmed by a signature-verified webhook; each seller ships and tracks **their own items**.
* **Built-in trust:** reviews only from real buyers (with a *verified purchase* badge computed by the database), seller ratings, public questions and answers, product comparison, and a return, refund and dispute flow.
* **Three roles** (customer, vendor and administrator) enforced with Row Level Security in the database, not just in the interface.
* **Bilingual (ES/EN) and multi-currency (MXN/USD)**, and the amount Stripe charges comes from the same exchange rate shown on screen.
* **Security and privacy:** server-side validation, an insert-only admin audit log, a contact form with rate limiting, terms and a privacy notice written for an educational demo, and data export and deletion requests.
* **Quality:** unit tests, continuous integration on every pull request, end-to-end smoke tests, automated accessibility review (axe-core, WCAG 2.1 AA) and the SQL of every database change versioned in `supabase/migrations`.

## ✨ Features

### Marketplace
* **Vendor applications.** Anyone can apply at `/vender` with their business details and an identity document (stored in a private bucket that only administrators can read). An administrator reviews it at `/admin/solicitudes` and approves it with an editable URL slug or rejects it with a reason; approval changes the user's role, creates the business and closes the application in a single transaction.
* **Stores.** Each business has a public page at `/negocio/[slug]`, appears in the `/negocios` directory, uploads its own logo and cover, and has a **seller rating** (the average of the visible reviews of its products).
* **Product management.** Vendors create products, upload images (cover and removal) and add or remove variants (SKU, size, color, special price, stock) from the product page, without touching SQL.
* **"Sold by" everywhere.** Product cards and pages say who sells each item; categories can be **filtered by vendor** and search also finds **business names**.
* **Pausing a vendor.** Deactivating a business hides its store and removes its products from the home page, categories, search and best sellers.
* **One payment across vendors.** A cart can mix businesses and is paid once, generating a single order; each vendor sees only the orders that contain their items.

### Shopping experience
* **Full catalog at `/buscar`** with filters for deals, second-hand and official store.
* **Catalog by category**, live search, filters and sorting, featured, new and best-seller sections, related products, wishlist, size guide and variant selection with its own stock.
* **Product comparison.** Up to four side by side (best price highlighted, vendor, rating, available sizes and colors, specifications) and a *Compare with other businesses* block on every product (same category, different vendor).
* **Cart and checkout.** Persistent cart, guest or signed-in purchase, promo codes, shipping calculation and a printable receipt. Signed-in users keep an **address book** (`/cuenta/direcciones`) and pick one at checkout.
* **Orders.** History with a status indicator, **per-item shipping and tracking** on the receipt and a star rating for each delivery.
* **Cart notice.** If a product changed price or stock, or stopped being available since it was added, the cart and checkout show a notice before paying, and a button refreshes the cart.
* **Returns, refunds and disputes.** The buyer can return a shipped item within 30 days; the vendor approves or rejects; a rejection can be escalated to Omnara; the administrator refunds through Stripe. Buyer, vendor and administrator talk in a single thread, and the refund amount is computed in the database (item price minus its share of the discount; shipping excluded).
* **Reviews and questions.** Only buyers can review a product and the badge is set by the database, never by the client. Any signed-in user can ask the vendor a public question. Administrators can hide a review or question without deleting it.
* **Customer support.** A contact form that goes to an administrator inbox, and a help center.
* **Bilingual and multi-currency.** Interface in Spanish and English (including sign-in and sign-up) and an MXN/USD selector that recalculates every price and the amount Stripe charges.

### Operations
* **Inventory** per variant, low-stock alerts, automatic deduction at payment and a movement history.
* **Promotions** (percentage or fixed codes with a minimum, limit and validity) validated on the server and applied with a temporary Stripe coupon.
* **Statistics** for administrators and for each vendor: sales per day, top products, paid orders and average ticket, computed from the vendor's own items (USD sales are converted to MXN at the current rate).
* **Email notifications** (order confirmation, new sale, item shipped, returns, disputes, application result), queued by database triggers and sent with Resend; the queue is reviewed at `/admin/correos`.
* **Users, roles and moderation:** user and role management, review and question moderation, and a returns inbox.

### Security and privacy
* **Row Level Security on everything;** every sensitive write (returns, applications, questions, moderation, data requests) goes through a `SECURITY DEFINER` function that checks who is calling.
* **The server is in charge of money:** prices, shipping, discounts, refunds and currency conversion are recalculated on the server; the client only chooses *what* to buy.
* **Signature-verified, idempotent Stripe webhook**, **test-mode lock**, idempotent refunds and a CSP with the usual security headers.
* **Server-side validation** (zod) of products, businesses, codes, variants, addresses, returns, questions and contact.
* **Abuse protection:** the contact form only accepts messages through a database function that validates and rate-limits (3 per address and 40 in total per hour), plus a honeypot field.
* **Admin audit log** (`/admin/bitacora`): who changed which fields, written by triggers, insert-only and without copying personal data.
* **Privacy:** terms and privacy notice (ES/EN) stating that it is an educational project with no real sales, personal data export (`/cuenta/privacidad`) and account deletion requests handled by an administrator.
* **Least privilege and secret handling:** the *service-role* key is used in a few specific places; `.env*` and key files are excluded from git.

## 🎓 Relationship to the course content

### Participants in an operation

| Participant | In Omnara |
| --- | --- |
| **Customer**: searches and buys | Guest or registered customers |
| **Company**: offers products | Vendor businesses (`vendor` role + `businesses` table) |
| **Platform**: makes the operation possible | This Next.js application and its admin panel |
| **Payment provider**: processes and authorizes the payment | Stripe Checkout (test mode) |
| **Logistics**: storage, shipping and delivery | Shipping cost, address book, per-vendor shipment and tracking number |
| **Technology provider**: hosting, infrastructure and software | Vercel (hosting) and Supabase (database, authentication and files) |

### Platform functions

| Function | Where it is |
| --- | --- |
| Product catalog | Category and product pages, search and stores |
| Customer accounts | Supabase Auth: sign-up, sign-in, password recovery and `/cuenta` |
| Shopping cart | Zustand store persisted in the browser |
| Order management | Orders, statuses, tracking, receipts and admin and vendor views |
| Inventory | Stock per variant, alerts and movement history |
| Payments | Stripe Checkout + webhook |
| Promotions | Promo codes (managed by the administrator) |
| Reviews and reputation | Verified reviews, ratings, questions and comparison |
| Returns and refunds | Requests, disputes and Stripe refunds |
| Notifications | Transactional emails |
| Customer support | Contact inbox and help center |

### What happens when a product is added to the cart

| Step in the course flow | Implementation |
| --- | --- |
| The customer selects the product | Variant selector on the product page |
| The platform records the selection | `useCartStore` (Zustand, `localStorage`) |
| The product information is queried | Data comes from Supabase through server queries |
| Availability is checked | The quantity is capped at stock when adding; the server checks again at payment |
| The cart is updated | Cart page: quantity, remove and empty state |
| The amount is calculated | Client subtotal for display only; the amount charged is always recalculated on the server |

The key idea (*information must stay in sync between interface, server and database*) is the reason the client never decides a price: the cart is a convenience and the server is the source of truth.

### The payment process

`Customer data → e-commerce platform → payment gateway (Stripe) → financial institution → authorization or rejection → confirmation to the store`

The last step is the one the course marks as essential ("the store needs to know the result to continue the order"). Omnara solves it with a **signature-verified Stripe webhook** that creates the order, deducts stock and records the history. The confirmation page polls the order for a moment, because the webhook is asynchronous, and uses the Stripe session id as proof of ownership so a guest can see their receipt.

### Front end and back end

| Front end = interaction | Back end = processing |
| --- | --- |
| Home, catalog and product pages | Server components, Next.js *server actions* and the Stripe webhook route |
| Cart, forms and buttons | Supabase Postgres (data, auth and files) with RLS |
| Vendor and admin dashboards | Inventory, orders, users and payments |

### Advantages and challenges of e-commerce

| Challenge | How Omnara addresses it |
| --- | --- |
| IT security | RLS, CSP, server-side validation, least-privilege keys, abuse limits and audit log |
| Fraud | Stripe processes the payment, the webhook signature is verified and there is a test-mode lock; vendors present an identity document before selling |
| Personal data protection | Minimal data, RLS limits it to its owner, private bucket for IDs, data export and deletion and a privacy notice |
| Competition | Several vendors share a catalog; comparison, ratings and filters help people choose |
| Logistics | Shipping cost, address book and address snapshot, per-vendor shipment with tracking and notifications (no carrier integration yet) |
| Returns | 30-day flow with vendor decision, dispute escalation and Stripe refunds |
| Consumer trust | Verified-purchase reviews, ratings, questions, moderation and public stores |
| Availability and technology dependence | Managed hosting on Vercel and Supabase |
| Shipping costs | Configurable free-shipping threshold and flat rate |
| Legal compliance | Terms and privacy notice for an educational demo: they state that no product is real or sold, that payments are test payments and that shipping, returns and refunds are simulated |
| User experience | Responsive, bilingual, visible focus and reduced-motion support |

## 🔭 Future work

Omnara is a complete teaching marketplace. Known limits and next steps if it were taken to production:

* **Real money movement.** Vendor payouts and the 3% commission exist as a *simulated* ledger (no money moves). Splitting a real payment among vendors would require Stripe Connect, with an account and onboarding for each vendor.
* **Real carriers.** Tracking numbers and tracking are simulated (three demo carriers, `SIM-` numbers). Real rates and labels would need a contract and an API from a carrier.
* **Restocking on returns:** it is an explicit action by the vendor or administrator (not automatic, because the item may arrive damaged). Cancelling a shipment before it leaves does restock automatically.
* **Moderation response times** are a policy decision, not a code one.
* **Browser tests in CI.** Unit tests run in CI. The Playwright smoke tests, the axe-core accessibility review (`npm run e2e`) and the database rules script (`supabase/tests/database_checks.sql`, which always rolls back) run on demand because they require a configured Supabase project.

## 🎨 Design

The interface follows the blue palette of the Figma design (*Web 1* page), in light mode and with the Inter typeface. The colors live as variables in `src/app/globals.css`:

| Use | Color |
| --- | --- |
| Hero and footer | Navy blue `#102a56` |
| Buttons and links | Blue `#1d4ed8` |
| Details and badges | Teal `#0f766e` |
| Background | Very light blue-gray `#f8fafc` |
| Text | Ink `#0f172a` |

## 🌿 Branches

| Branch | Use |
| --- | --- |
| `main` | Main and default branch; the one that is published. |
| `development` | Secondary integration branch. |

Every change is made on its own branch, merged into `development` through a pull request and from there goes to `main`.

## 🛠 Tech stack

* **Framework:** Next.js 16 (App Router), React 19
* **Language:** TypeScript
* **Styles:** Tailwind CSS v4, shadcn/ui (Base UI primitives)
* **Backend:** Supabase (Postgres, Auth, Storage, Row Level Security)
* **Payments:** Stripe (test mode, locked)
* **State and data:** Zustand, TanStack Query
* **Languages:** next-intl (`/es`, `/en`)
* **Hosting:** Vercel + Supabase

> Next.js 16 renames `middleware.ts` to `src/proxy.ts`. `AGENTS.md` points to the documentation bundled in `node_modules/next/dist/docs/` before writing framework code.

## 🚀 Installation and setup

You need Node.js 20 or later and a Supabase project.

1. **Clone and install**
   ```bash
   git clone https://github.com/jp-software-dev/omnara-ecommerce.git
   cd omnara-ecommerce
   npm install
   ```

2. **Create `.env.local`** in the project root (git ignores it):
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   STRIPE_SECRET_KEY=
   STRIPE_WEBHOOK_SECRET=
   # Optional: their features stay inactive until you set them
   RESEND_API_KEY=
   EMAIL_FROM=
   CRON_SECRET=
   NEXT_PUBLIC_SITE_URL=
   ```

   | Variable | What it is needed for |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Everything that reads or writes data |
   | `SUPABASE_SERVICE_ROLE_KEY` | Code validation, best sellers, the Stripe webhook and order confirmation. **Server only: never expose it to the browser.** |
   | `STRIPE_SECRET_KEY` | Payment with Stripe. It must be a test key (`sk_test_…`) or the app does not start Stripe. **Leave it empty to use the simulated payment** (see *Demo mode*). |
   | `STRIPE_WEBHOOK_SECRET` | Verify the webhook signatures so orders can be created |
   | `RESEND_API_KEY`, `EMAIL_FROM` | Sending emails. Without them they are queued and `/admin/correos` says so. |
   | `CRON_SECRET` | Protects `/api/cron/send-emails`, a safety net that resends queued emails. |
   | `NEXT_PUBLIC_SITE_URL` | Base URL of the links inside emails. |
   | *Leaked passwords* | Handled by the app: sign-up and password reset query the Have I Been Pwned range API sending only the first 5 characters of the SHA-1 hash (k-anonymity; if the service is down, it lets the user continue). The Supabase dashboard option is optional on top of this. |

3. **Forward Stripe webhooks** during development (Stripe CLI) and copy the secret it shows into `STRIPE_WEBHOOK_SECRET`:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` (it redirects to `/es`).

5. **Create the first administrator.** Sign up at `/es/signup`, confirm the email and change the account's role in the Supabase SQL editor:
   ```sql
   update public.profiles set role = 'admin' where id = '<your-user-id>';
   ```

6. **Onboard a vendor.** Ask the student to sign up and, at `/admin/negocios`, choose them as the owner and fill in the business details. Their account becomes a vendor automatically and they can manage products at `/admin/productos`.

### The order lifecycle: shipping, tracking and closing

Every order is split into **shipments, one per vendor** (products without a vendor belong to Omnara and also have a shipment). A shipment moves through `confirmed → preparing → shipped → in transit → arrived in your state → out for delivery → delivered → completed`, on a real-time schedule:

* **Timings** (editable at `/admin/calendario`): preparation 2 h after payment; shipping **exactly 24 h after payment** (the promise); then 6 h, 36 h, 12 h and 6 h. The carrier steps only happen **Monday to Saturday, 08:00 to 20:00 (America/Mexico_City) and not on Mexican public holidays** (2026-2028 are loaded).
* **Who moves it:** a `pg_cron` job (`omnara-advance-shipments`, every 5 minutes) applies the due steps, and opening an order also applies them. Each step is recorded as an insert-only event with the time it was due.
* **The customer closes it.** The order becomes `completed` only when the customer confirms *"I received it"* (from the order or, for guests, from the link with the secret token). It never closes on its own; reminders are sent at 2 and 7 days.
* **What delivery unlocks:** reviews (verified purchase), the 30-day return window (counted from delivery) and the simulated payout to the vendor.
* **Cancelling before shipping.** The customer can cancel while the order is confirmed or preparing: the items go back to inventory, the refund is simulated (shipping only if the whole order is cancelled) and the promotion's usage is returned.
* **Operations (`/admin/envios`):** pause or resume, force the next step and log incidents (delay, failed attempt, damaged package). A delay *adds* hours to the next step and shifts everything after it; the customer gets an email and tracking shows a notice. Vendors mark *preparing* from the order.
* **Emails** at every milestone (preparation, arrival in your state, delivery out and delivered), reminders, incidents, cancellation and a PDF purchase receipt; the vendor is notified when the customer confirms.
* **Shipping is charged per package:** each vendor (and Omnara for its own items) ships its package and charges the flat rate unless *its* part of the cart reaches the free-shipping amount; checkout shows how many packages there are.
* **In-site notifications:** a bell in the header lists order milestones for buyers and new sales for vendors, with an unread counter and two switches. They are created by a database trigger and only their owner can read them; guests receive emails only.
* **Deliveries are within Mexico only** (enforced by an address constraint and an order trigger).
* **Reports:** `/admin/cumplimiento` (funnel from shipping to review, preparation and transit times, punctuality, returns by reason, per-vendor table and commission) with CSV download; each vendor sees their own.

### Demo mode: simulated payments, payouts and carriers

Omnara is an educational demo, so it can be tried end to end without payment accounts:

* **Simulated payment.** Without `STRIPE_SECRET_KEY` and with `app_settings.demo_payments_enabled = true`, checkout shows a *Simulated payment* notice and an address form, and creates a sample order (`DEMO-XXXXXXXX`) with `place_demo_order`. Prices, shipping, codes and stock are recalculated in the database; guests receive a link with an unguessable token; there is a maximum of 5 demo orders per buyer and 60 in total per hour. Approving a return on these orders records a simulated refund. To turn it off: `update public.app_settings set demo_payments_enabled = false;`. When a Stripe key is configured, checkout goes back to Stripe.
* **Commission and payouts.** Omnara keeps 3% (`app_settings.commission_bps = 300`) of every shipped item. `/admin/pagos` shows what is owed to each vendor and lets you record a **simulated** payout (a ledger entry; items with an open or refunded return are withheld and none is paid twice). Vendors see their balance and history on the same page.
* **Simulated carriers.** Vendors choose a demo carrier (Omnara Express, DemoPaq, EcoEnvíos) and generate a `SIM-` tracking number; the order page shows a tracking history that advances over time.
* **Same item across businesses.** Each category has a *Model code* attribute; products with the same code from other businesses appear first under "The same item at other businesses".
* **Photos in disputes.** Buyer, vendor and administrator can attach JPG, PNG or WebP (up to 3 MB) to a return message; the bucket is private and photos are shown with signed URLs.
* **Database checks.** `supabase/tests/database_checks.sql` re-runs the rules inside a transaction that always rolls back.

### Setting up emails (Resend)

Order, shipping, return and application emails are sent with [Resend](https://resend.com). While it is not configured, the app works normally: emails are queued and `/admin/correos` says they are not being sent.

1. Create a free account at resend.com.
2. **API Keys → Create API Key** with *Sending access* permission. Copy it right away (it is shown only once). That is `RESEND_API_KEY`.
3. Choose the sender, `EMAIL_FROM`:
   * **To test quickly:** `Omnara <onboarding@resend.dev>`. The shared test sender usually only delivers to the email of your own Resend account.
   * **To write to real customers:** in **Domains → Add Domain** add a domain of yours, create the DNS records Resend shows (SPF and DKIM), wait for it to say *Verified* and use an address from that domain, for example `Omnara <pedidos@yourdomain.com>`.
4. Set the variables in two places: `.env.local` (to test locally) and **Vercel → your project → Settings → Environment Variables** for Production and Preview, then redeploy. Optional but useful: `NEXT_PUBLIC_SITE_URL` (the site address, for the links in emails) and `CRON_SECRET` (a long random string, for example from `openssl rand -hex 32`).
5. Check it: sign in as an administrator and open **Emails**: it should say email is configured. Place a test order (or press *Send pending emails now*) and watch them move from *Pending* to *Sent*. If any fails, its error appears next to it.

Resend's free plan has sending limits and the test sender is not for production, so verify your own domain before using it for real.

**Sample data:** `supabase/seed/sample_orders.sql` creates 7 guest orders, one in each state (confirmed, preparing, shipped, out for delivery, delivered, closed and rated, cancelled), through the real functions. Every active product has a `modelo` code (migration `…22`; internal `OMN-…` codes, not manufacturer ones).

### Scheduled email sending

Emails are queued by database triggers and sent right after the action that caused them. The ones that cannot go out at that moment (provider outage, retry, **reminders** created by the scheduler) are picked up by a `pg_cron` job, `omnara-send-emails`, which runs every 5 minutes and, only if there are pending emails, calls the `/api/cron/send-emails` route.

The job authenticates with a shared secret and **does nothing until it exists**, so it is safe to leave installed. To activate it:

1. Generate a long random value (`openssl rand -hex 32`), set it as `CRON_SECRET` in the app's environment (Vercel → Settings → Environment Variables) and redeploy.
2. Store the **same value** in Supabase Vault under the name `omnara_cron_secret`:
   ```sql
   select vault.create_secret('<the same value>', 'omnara_cron_secret');
   ```
3. Open **Emails** as an administrator: *Scheduled sending* should say it is active. Failed emails (5 attempts) are marked *failed* and can be queued again with **Retry**.

Sending still requires `RESEND_API_KEY`, `EMAIL_FROM` and `SUPABASE_SERVICE_ROLE_KEY` (see above).

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serves the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript type check |
| `npm test` | Unit tests (Vitest) |
| `npm run e2e` | End-to-end tests (Playwright with the installed Chrome): smoke, axe accessibility on the public pages, saved cart and sign-in for the three roles (customer, vendor and administrator: entry, role-based areas, sign-out and wrong password). They never place an order. They are not part of CI because the app needs the Supabase variables. The cart and sign-in ones use the accounts in `.env.test-accounts` (a local file ignored by git) and are skipped if it is missing or if the server is not local |

> **Database:** the full schema is versioned as SQL in `supabase/migrations` (original tables, RLS, policies and every later change); apply the files in name order on an empty Supabase project. The demo catalog data and the migrations of the other apps that share this Supabase project are not included (see `supabase/migrations/README.md`).

### Database: migrations, types, checks and sample data

* **Apply the migrations in name order** (`supabase/migrations/`, SQL editor or Supabase CLI). The Nexo ones (`20261128…`) are additive and idempotent (`if not exists`, `create or replace`): they never delete data, so running them twice is safe. Review the project's *migrations* list before applying.
* **Regenerate `src/lib/supabase/types.ts`** after any schema change (replace `<project-ref>` with the project id):
  ```bash
  npx supabase gen types typescript --project-id <project-ref> --schema public > src/lib/supabase/types.ts
  ```
* **Run the checks** with `supabase/tests/database_checks.sql`: paste the whole file into the SQL editor (or `psql -f`). Everything runs in a transaction that **always rolls back**, nothing is left behind and the last notice must say `ALL CHECKS PASSED`. It requires at least one administrator profile.
* **Optional sample catalog for the Nexo screens:** `supabase/seed/nexo_sample_catalog.sql` fills in taglines, cities and empty states, **marks the stores as verified with sample data**, turns one product into a used one and adds a reference price to two. It is not a migration and never runs on its own; run it by hand only on a demo database.
* **Tests:** `npm test` (unit), `npm run e2e` (browser, requires the development server variables) and the checks above.

## 🗂 Project documentation by stage

The course associates each stage of the software life cycle with a document. For Omnara:

| Stage | Document | Where |
| --- | --- | --- |
| Need and requirements | Functional scope | *Features* in this README and `docs/DOCUMENTACION_FUNCIONAL` |
| Design | Architecture and data model | *Tech stack* above; schema in Supabase |
| Development | Technical documentation | `docs/DOCUMENTACION_TECNICA`; comments where the reason is not obvious; `AGENTS.md` |
| Testing | Results and incidents | Unit tests (`npm test`), CI verification on every pull request and each one's test plan |
| Deployment | Installation manual | *Installation and setup* above |
| Maintenance | Change log | Git history and merged pull requests |
