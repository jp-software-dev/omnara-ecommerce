// import Image from "next/image";
// import { notFound } from "next/navigation";
// import { BadgeCheck, MessageCircle, Plus, RotateCcw, Truck } from "lucide-react";
// import { Link } from "@/i18n/navigation";
// import {
//   getCachedBusinessBySlug,
//   getCachedBusinessRatings,
//   getCachedProductsByBusiness,
// } from "@/lib/supabase/queries";
// import { BusinessRatingBadge } from "@/components/shop/business-rating";
// import { StoreProducts } from "@/components/shop/store-products";

// const btnPrimary =
//   "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90";
// const btnOutline =
//   "inline-flex h-10 items-center justify-center gap-2 rounded-lg border bg-card px-4 text-sm font-semibold text-brand-strong transition-colors hover:bg-muted";

// // Datos falsos hasta que existan en la base de datos.
// const policies = [
//   {
//     icon: Truck,
//     title: "Envíos estándar",
//     text: "Estándar: $99. Preparación en 1–2 días hábiles. Cobertura: toda la República.",
//   },
//   {
//     icon: RotateCcw,
//     title: "Devoluciones en 14 días",
//     text: "Desde la recepción. El comprador asume el retorno por desistimiento. Sin costo si hay defecto.",
//   },
//   {
//     icon: BadgeCheck,
//     title: "Identidad, no garantía de calidad",
//     text: "Verificación de datos profesionales. Consulta la ficha y las opiniones antes de comprar.",
//   },
// ];

// export default async function BusinessStorefrontPage({
//   params,
// }: {
//   params: Promise<{ slug: string; locale: string }>;
// }) {
//   const { slug, locale } = await params;

//   const business = await getCachedBusinessBySlug(slug);
//   if (!business) {
//     notFound();
//   }

//   const [products, ratings] = await Promise.all([
//     getCachedProductsByBusiness(business.owner_id),
//     getCachedBusinessRatings([business.id]),
//   ]);

//   const initials = business.name
//     .split(" ")
//     .slice(0, 2)
//     .map((word) => word[0])
//     .join("")
//     .toUpperCase();

//   const tab = "whitespace-nowrap pb-3 text-sm text-muted-foreground hover:text-foreground";

//   return (
//     <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 pt-6 pb-16">
//       {/* Migas de pan */}
//       <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
//         <Link href="/" className="hover:text-foreground">
//           Inicio
//         </Link>
//         <span className="mx-2">/</span>
//         <Link href="/negocios" className="hover:text-foreground">
//           Tiendas
//         </Link>
//         <span className="mx-2">/</span>
//         <span className="text-foreground">{business.name}</span>
//       </nav>

//       {/* Banner */}
//       <div className="relative h-48 overflow-hidden rounded-3xl bg-muted sm:h-64">
//         {business.banner_url ? (
//           <Image
//             src={business.banner_url}
//             alt=""
//             fill
//             sizes="(min-width: 1280px) 1280px, 100vw"
//             className="object-cover"
//             priority
//           />
//         ) : (
//           <div className="absolute inset-0 bg-gradient-to-br from-neutral-700 to-neutral-900" />
//         )}
//         <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent" />
//         {/* Texto falso: luego viene de un campo "lema" de la tienda */}
//         <div className="absolute inset-y-0 left-0 flex flex-col justify-center gap-2 p-6 sm:p-10">
//           <p className="text-xs font-semibold tracking-wide text-link uppercase">
//             Hecho con cuidado
//           </p>
//           <p className="font-heading text-3xl leading-tight font-semibold text-white sm:text-4xl">
//             Productos con
//             <br />
//             historia.
//           </p>
//         </div>
//       </div>

//       {/* Encabezado de la tienda */}
//       <section className="grid gap-6 lg:grid-cols-[1fr_auto]">
//         <div>
//           <div className="flex items-start gap-4">
//             <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-brand-soft font-heading text-xl font-semibold text-brand-strong">
//               {business.logo_url ? (
//                 <Image
//                   src={business.logo_url}
//                   alt={business.name}
//                   fill
//                   sizes="64px"
//                   className="object-cover"
//                 />
//               ) : (
//                 initials
//               )}
//             </div>
//             <div className="min-w-0">
//               <h1 className="text-2xl font-semibold tracking-tight text-brand-strong">
//                 {business.name}
//               </h1>
//               <p className="text-sm text-muted-foreground">Profesional · Datos verificados</p>
//               <div id="opiniones" className="mt-1">
//                 <BusinessRatingBadge rating={ratings.get(business.id)} locale={locale} />
//               </div>
//             </div>
//           </div>
//           {business.description ? (
//             <p id="sobre" className="mt-4 max-w-3xl text-muted-foreground">
//               {business.description}
//             </p>
//           ) : null}
//         </div>

//         {/* Botones sin función todavía */}
//         <div className="flex flex-col gap-2 lg:items-end">
//           <div className="flex gap-2">
//             <button type="button" className={btnPrimary}>
//               <Plus className="size-4" />
//               Seguir tienda
//             </button>
//             <Link href="/contacto" className={btnOutline}>
//               <MessageCircle className="size-4" />
//               Contactar
//             </Link>
//           </div>
//           <p className="text-sm text-muted-foreground">
//             628 seguidores · Responde en 1 día hábil
//           </p>
//           <span className="w-fit rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-strong">
//             Datos profesionales verificados
//           </span>
//         </div>
//       </section>

//       {/* Pestañas (anclas dentro de la misma página) */}
//       <nav className="flex gap-6 overflow-x-auto border-b">
//         <a
//           href="#productos"
//           className="-mb-px whitespace-nowrap border-b-2 border-primary pb-3 text-sm font-semibold text-brand-strong"
//         >
//           Productos ({products.length})
//         </a>
//         <a href="#sobre" className={tab}>
//           Sobre la tienda
//         </a>
//         <a href="#opiniones" className={tab}>
//           Opiniones
//         </a>
//         <a href="#politicas" className={tab}>
//           Envíos y devoluciones
//         </a>
//       </nav>

//       {/* Productos */}
//       <section id="productos" className="scroll-mt-32">
//         {products.length === 0 ? (
//           <p className="text-sm text-muted-foreground">
//             {locale === "en"
//               ? "This business has no active products yet."
//               : "Este negocio todavía no tiene productos activos."}
//           </p>
//         ) : (
//           <StoreProducts products={products} storeName={business.name} locale={locale} />
//         )}
//       </section>

//       {/* Políticas */}
//       <section id="politicas" className="scroll-mt-32">
//         <h2 className="text-2xl font-semibold tracking-tight">Comprar en {business.name}</h2>
//         <p className="mt-1 text-sm text-muted-foreground">
//           Políticas del vendedor profesional. Se muestran también antes del pago.
//         </p>
//         <div className="mt-6 grid gap-4 md:grid-cols-3">
//           {policies.map(({ icon: Icon, title, text }) => (
//             <div key={title} className="rounded-2xl border bg-card p-6">
//               <Icon className="size-6 text-brand-strong" />
//               <h3 className="mt-4 text-lg font-semibold">{title}</h3>
//               <p className="mt-1 text-sm text-muted-foreground">{text}</p>
//             </div>
//           ))}
//         </div>
//       </section>
//     </main>
//   );
// }


import Image from "next/image";
import { notFound } from "next/navigation";
import { BadgeCheck, Globe, MessageCircle, RotateCcw, Truck } from "lucide-react";
import { websiteLabel } from "@/lib/website-url";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import {
  getBusinessBySlug,
  getBusinessFollowersCount,
  getBusinessRatings,
  getBusinessResponseHours,
  getFollowState,
  getProductsByBusiness,
} from "@/lib/supabase/queries";
import { BusinessRatingBadge } from "@/components/shop/business-rating";
import { FollowButton } from "@/components/shop/follow-button";
import { StoreProducts } from "@/components/shop/store-products";

const btnOutline =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg border bg-card px-4 text-sm font-semibold text-brand-strong transition-colors hover:bg-muted";

type StoreT = Awaited<ReturnType<typeof getTranslations<"storePage">>>;

function responseText(hours: number | null, t: StoreT) {
  if (hours === null) return null;
  if (hours < 1) return t("respondsUnderHour");
  if (hours < 24) return t("respondsHours", { hours: Math.round(hours) });
  const days = Math.round(hours / 24);
  return t("respondsDays", { days });
}

export default async function BusinessStorefrontPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  const t = await getTranslations("storePage");

  const business = await getBusinessBySlug(slug);
  if (!business) {
    notFound();
  }

  const [products, ratings, followers, follow, responseHours] = await Promise.all([
    getProductsByBusiness(business.owner_id),
    getBusinessRatings([business.id]),
    getBusinessFollowersCount(business.id),
    getFollowState(business.id),
    getBusinessResponseHours(business.owner_id),
  ]);

  const initials = business.name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const individual = business.seller_type === "individual";
  const typeLabel = individual ? t("individual") : t("professional");
  const verifiedLabel = business.verified_at
    ? individual
      ? t("identityVerified")
      : t("dataVerified")
    : null;
  const location = [business.city, business.state].filter(Boolean).join(", ");
  const response = responseText(responseHours, t);
  const mxn = (cents: number) => formatPrice(cents, "MXN", locale);

  const prepDays =
    business.shipping_prep_days_min === business.shipping_prep_days_max
      ? `${business.shipping_prep_days_min}`
      : `${business.shipping_prep_days_min}–${business.shipping_prep_days_max}`;
  const shippingCost =
    business.shipping_cost_mxn_cents === null
      ? t("shippingAtCheckout")
      : business.shipping_cost_mxn_cents === 0
        ? t("shippingFree")
        : t("shippingStandard", { price: mxn(business.shipping_cost_mxn_cents) });

  const policies = [
    {
      icon: Truck,
      title: business.city ? t("shippingFrom", { city: business.city }) : t("shipping"),
      text: t("shippingText", { cost: shippingCost, days: prepDays }),
    },
    {
      icon: RotateCcw,
      title: t("returnsTitle", { days: business.return_window_days }),
      text:
        business.return_shipping_paid_by === "seller"
          ? t("returnsSellerPays")
          : t("returnsBuyerPays"),
    },
    {
      icon: BadgeCheck,
      title: t("identityTitle"),
      text: individual ? t("identityIndividual") : t("identityProfessional"),
    },
  ];

  const tab = "whitespace-nowrap pb-3 text-sm text-muted-foreground hover:text-foreground";

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 pt-6 pb-16">
      {/* Migas de pan */}
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          {t("home")}
        </Link>
        <span className="mx-2">/</span>
        <Link href="/negocios" className="hover:text-foreground">
          {t("stores")}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{business.name}</span>
      </nav>

      {/* Banner */}
      <div className="relative h-48 overflow-hidden rounded-3xl bg-muted sm:h-64">
        {business.banner_url ? (
          <Image
            src={business.banner_url}
            alt=""
            fill
            sizes="(min-width: 1280px) 1280px, 100vw"
            className="object-cover"
            loading="eager"
            fetchPriority="high"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-neutral-700 to-neutral-900" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent" />
        <div className="absolute inset-y-0 left-0 flex max-w-xl flex-col justify-center gap-2 p-6 sm:p-10">
          <p className="text-xs font-semibold tracking-wide text-link uppercase">
            {location || t("storeOnOmnara")}
          </p>
          <p className="font-heading text-3xl leading-tight font-semibold text-white sm:text-4xl">
            {business.tagline ?? business.name}
          </p>
        </div>
      </div>

      {/* Encabezado de la tienda */}
      <section className="grid gap-6 lg:grid-cols-[1fr_auto]">
        <div>
          <div className="flex items-start gap-4">
            <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-brand-soft font-heading text-xl font-semibold text-brand-strong">
              {business.logo_url ? (
                <Image
                  src={business.logo_url}
                  alt={business.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              ) : (
                initials
              )}
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight text-brand-strong">
                {business.name}
              </h1>
              <p className="text-sm text-muted-foreground">
                {typeLabel}
                {verifiedLabel ? ` · ${verifiedLabel}` : ""}
                {location ? ` · ${location}` : ""}
              </p>
              <div id="opiniones" className="mt-1">
                <BusinessRatingBadge rating={ratings.get(business.id)} locale={locale} />
              </div>
            </div>
          </div>
          {business.description ? (
            <p id="sobre" className="mt-4 max-w-3xl text-muted-foreground">
              {business.description}
            </p>
          ) : null}
          {business.website_url ? (
            <p className="mt-3 text-sm">
              {/* The address is checked (http/https only) before it is saved; the link opens in a new tab without passing the referrer. */}
              <a
                href={business.website_url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex items-center gap-1.5 font-medium text-brand-strong underline-offset-4 hover:underline"
              >
                <Globe className="size-4" aria-hidden="true" />
                {t("website")}: {websiteLabel(business.website_url)}
              </a>
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2 lg:items-end">
          <div className="flex gap-2">
            <FollowButton
              businessId={business.id}
              initialFollowing={follow.following}
              signedIn={follow.signedIn}
              locale={locale}
            />
            <Link href="/contacto" className={cn(btnOutline)}>
              <MessageCircle className="size-4" />
              {t("contact")}
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">
            {t("followers", { count: followers })}
            {response ? ` · ${response}` : ""}
          </p>
          {verifiedLabel ? (
            <span className="w-fit rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-strong">
              {individual ? t("identityVerified") : t("professionalVerified")}
            </span>
          ) : null}
        </div>
      </section>

      {/* Pestañas (anclas dentro de la misma página) */}
      <nav className="flex gap-6 overflow-x-auto border-b">
        <a
          href="#productos"
          className="-mb-px whitespace-nowrap border-b-2 border-primary pb-3 text-sm font-semibold text-brand-strong"
        >
          {t("tabProducts", { count: products.length })}
        </a>
        <a href="#sobre" className={tab}>
          {t("tabAbout")}
        </a>
        <a href="#opiniones" className={tab}>
          {t("tabReviews")}
        </a>
        <a href="#politicas" className={tab}>
          {t("tabPolicies")}
        </a>
      </nav>

      {/* Productos */}
      <section id="productos" className="scroll-mt-32">
        {products.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t("noProducts")}
          </p>
        ) : (
          <StoreProducts products={products} storeName={business.name} locale={locale} />
        )}
      </section>

      {/* Políticas */}
      <section id="politicas" className="scroll-mt-32">
        <h2 className="text-2xl font-semibold tracking-tight">{t("buyAt", { store: business.name })}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {individual ? t("policiesIndividual") : t("policiesProfessional")}
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {policies.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border bg-card p-6">
              <Icon className="size-6 text-brand-strong" />
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}