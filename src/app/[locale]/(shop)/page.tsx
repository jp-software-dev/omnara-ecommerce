// import {
//   ArrowRight,
//   BadgeCheck,
//   CreditCard,
//   MessageCircle,
//   PackageCheck,
//   ShieldCheck,
// } from "lucide-react";
// import { Link } from "@/i18n/navigation";
// import {
//   CATEGORY_ICONS,
//   ImagePlaceholder,
//   MockProductCard,
//   SectionHeader,
//   StoreCard,
// } from "@/components/shop/home-blocks";
// import { mockCategories, mockDeals, mockNew, mockStores } from "@/lib/mock/home-mock";

// const btnPrimary =
//   "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90";
// const btnLight =
//   "inline-flex h-11 items-center justify-center rounded-lg bg-white px-5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-white/90";
// const btnOutline =
//   "inline-flex h-11 items-center justify-center gap-2 rounded-lg border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted";

// const trust = [
//   { icon: BadgeCheck, text: "Conoce a cada vendedor" },
//   { icon: CreditCard, text: "Un pago para toda tu compra" },
//   { icon: PackageCheck, text: "Envíos separados, seguimiento claro" },
// ];

// const steps = [
//   { n: "01", title: "Elige con información", text: "Revisa el estado del producto, la identidad del vendedor y sus políticas." },
//   { n: "02", title: "Paga una sola vez", text: "Añade productos de distintas tiendas y revisa el total antes de pagar." },
//   { n: "03", title: "Sigue cada envío", text: "Cada vendedor prepara su paquete. Verás plazos y seguimiento por separado." },
// ];

// export default function HomePage() {
//   return (
//     <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-16 px-4 pt-6 pb-16">
//       {/* 1. Hero */}
//       <section className="grid overflow-hidden rounded-3xl bg-neutral-950 text-white md:grid-cols-[1fr_1.05fr] dark:bg-card">
//         <div className="flex flex-col justify-center gap-6 p-8 md:p-12">
//           <span className="w-fit rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-strong">
//             Tiendas y personas. Más posibilidades.
//           </span>
//           <h1 className="text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
//             Lo que buscas,
//             <br />
//             con quien lo tiene.
//           </h1>
//           <p className="max-w-md text-base text-white/70">
//             Descubre productos nuevos y de segunda mano. Compara, conoce al vendedor y compra todo
//             en un mismo lugar.
//           </p>
//           <div className="flex flex-wrap gap-3">
//             <Link href="/buscar" className={btnPrimary}>
//               <ArrowRight className="size-4" />
//               Explorar productos
//             </Link>
//             <Link href="/negocios" className={btnLight}>
//               Conocer las tiendas
//             </Link>
//           </div>
//           <p className="text-xs text-white/50">
//             Identidad visible · Pago único · Seguimiento por tienda
//           </p>
//         </div>

//         <div className="relative min-h-72 md:min-h-[440px]">
//           <ImagePlaceholder className="absolute inset-0 from-neutral-700 to-neutral-900" />
//           <div className="absolute right-4 bottom-4 left-4 rounded-xl bg-card p-4 text-card-foreground shadow-lg sm:right-auto sm:w-80">
//             <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
//               Casa Norte · Profesional
//             </p>
//             <p className="mt-1 font-heading text-lg font-semibold">Diseño que se queda contigo</p>
//             <Link
//               href="/categoria/hogar"
//               className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-brand-strong hover:underline"
//             >
//               Ver colección de hogar
//               <ArrowRight className="size-4" />
//             </Link>
//           </div>
//         </div>
//       </section>

//       {/* 2. Franja de confianza */}
//       <section className="-mt-8 grid gap-3 text-sm text-muted-foreground sm:grid-cols-3">
//         {trust.map(({ icon: Icon, text }) => (
//           <div key={text} className="flex items-center justify-center gap-2">
//             <Icon className="size-5 text-brand-strong" />
//             {text}
//           </div>
//         ))}
//       </section>

//       {/* 3. Categorías */}
//       <section>
//         <SectionHeader
//           title="Encuentra tu próxima buena compra"
//           href="/buscar"
//           linkLabel="Ver categorías"
//         />
//         <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
//           {mockCategories.map((category) => {
//             const Icon = CATEGORY_ICONS[category.icon];
//             return (
//               <Link
//                 key={category.name}
//                 href={category.href}
//                 className="flex flex-col gap-4 rounded-2xl border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-foreground/5"
//               >
//                 <div className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand-strong">
//                   <Icon className="size-5" />
//                 </div>
//                 <div>
//                   <p className="text-sm font-semibold">{category.name}</p>
//                   <p className="text-xs text-muted-foreground">{category.count}</p>
//                 </div>
//               </Link>
//             );
//           })}
//         </div>
//       </section>

//       {/* 4. Buenas compras */}
//       <section>
//         <SectionHeader
//           title="Buenas compras, sin dar vueltas"
//           subtitle="Selección por precio y disponibilidad. Condiciones visibles en cada producto."
//           href="/buscar"
//           linkLabel="Explorar ofertas"
//         />
//         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
//           {mockDeals.map((product) => (
//             <MockProductCard key={product.id} product={product} />
//           ))}
//         </div>
//       </section>

//       {/* 5. Tiendas */}
//       <section>
//         <SectionHeader
//           title="Detrás de cada producto, una tienda"
//           subtitle="Destacadas por actividad reciente y opiniones de compradores. No son anuncios ni una garantía de calidad."
//           href="/negocios"
//           linkLabel="Todas las tiendas"
//         />
//         <div className="grid gap-4 md:grid-cols-3">
//           {mockStores.map((store) => (
//             <StoreCard key={store.id} store={store} />
//           ))}
//         </div>
//       </section>

//       {/* 6. Segunda mano */}
//       <section className="grid overflow-hidden rounded-3xl bg-brand-soft md:grid-cols-[1.1fr_1fr]">
//         <ImagePlaceholder className="min-h-56 md:min-h-72" />
//         <div className="flex flex-col justify-center gap-3 p-8 md:p-10">
//           <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">
//             Segunda mano, nuevas historias
//           </p>
//           <h2 className="text-3xl leading-tight font-semibold tracking-tight">
//             Una buena compra
//             <br />
//             no siempre es nueva.
//           </h2>
//           <p className="text-muted-foreground">
//             Estado, fotos y vendedor a la vista. Descubre piezas con mucho por ofrecer.
//           </p>
//           <Link href="/buscar" className={`${btnOutline} mt-2 w-fit`}>
//             Explorar segunda mano
//           </Link>
//         </div>
//       </section>

//       {/* 7. Recién llegados */}
//       <section>
//         <SectionHeader
//           title="Recién llegados a Omnara"
//           subtitle="Nuevas incorporaciones del catálogo. Stock actualizado por cada vendedor."
//           href="/buscar"
//           linkLabel="Ver novedades"
//         />
//         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
//           {mockNew.map((product) => (
//             <MockProductCard key={product.id} product={product} />
//           ))}
//         </div>
//       </section>

//       {/* 8. Cómo funciona */}
//       <section>
//         <SectionHeader title="Muchas tiendas. Una forma sencilla de comprar." />
//         <div className="grid gap-4 md:grid-cols-3">
//           {steps.map((step) => (
//             <div key={step.n} className="rounded-2xl border bg-card p-6">
//               <p className="font-heading text-2xl font-semibold text-brand-strong">{step.n}</p>
//               <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
//               <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* 9. Información importa */}
//       <section className="flex gap-4 rounded-2xl bg-brand-soft p-6">
//         <ShieldCheck className="mt-1 size-7 shrink-0 text-brand-strong" />
//         <div>
//           <h3 className="text-xl font-semibold">La información importa. También después de comprar.</h3>
//           <p className="mt-1 text-muted-foreground">
//             Una compra genera un pedido principal y un subpedido por tienda. Recibirás envíos
//             separados, con sus costos y políticas de devolución antes de pagar.
//           </p>
//           <Link
//             href="/ayuda"
//             className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand-strong hover:underline"
//           >
//             Cómo gestionamos pagos, incidencias y devoluciones
//             <ArrowRight className="size-4" />
//           </Link>
//         </div>
//       </section>

//       {/* 10. Vender */}
//       <section className="flex flex-col gap-6 rounded-3xl bg-neutral-950 p-8 text-white md:flex-row md:items-center md:justify-between md:p-10 dark:bg-card">
//         <div className="max-w-xl">
//           <p className="text-xs font-semibold tracking-wide text-primary uppercase">
//             Para particulares y profesionales
//           </p>
//           <h2 className="mt-2 text-3xl font-semibold tracking-tight">Tu próxima venta empieza aquí.</h2>
//           <p className="mt-2 text-white/70">
//             Usa tu misma cuenta para comprar y vender. Crea tu tienda, verifica tus datos y gestiona
//             todo desde Seller Hub.
//           </p>
//         </div>
//         <div className="flex flex-col items-center gap-2">
//           <Link href="/vender" className={btnPrimary}>
//             Empezar a vender
//           </Link>
//           <p className="max-w-[14rem] text-center text-xs text-white/50">
//             Consulta requisitos y comisiones antes de registrarte.
//           </p>
//         </div>
//       </section>

//       {/* 11. Ayuda */}
//       <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
//         <div>
//           <h2 className="text-xl font-semibold">¿Tienes alguna duda?</h2>
//           <p className="text-sm text-muted-foreground">
//             Encuentra respuestas sobre comprar, vender y gestionar tus pedidos.
//           </p>
//         </div>
//         <Link href="/ayuda" className={btnOutline}>
//           <MessageCircle className="size-4" />
//           Ir al centro de ayuda
//         </Link>
//       </section>
//     </main>
//   );
// }


import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  CreditCard,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getHomeData } from "@/lib/supabase/queries";
import { pickLocale } from "@/lib/format";
import { BLUR_DATA_URL } from "@/lib/image";
import { ProductCard } from "@/components/shop/product-card";
import {
  categoryIcon,
  ImagePlaceholder,
  SectionHeader,
  StoreCard,
} from "@/components/shop/home-blocks";

const btnPrimary =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90";
const btnLight =
  "inline-flex h-11 items-center justify-center rounded-lg bg-white px-5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-white/90";
const btnOutline =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted";

const trust = [
  { icon: BadgeCheck, text: "Conoce a cada vendedor" },
  { icon: CreditCard, text: "Un pago para toda tu compra" },
  { icon: PackageCheck, text: "Envíos separados, seguimiento claro" },
];

const steps = [
  { n: "01", title: "Elige con información", text: "Revisa el estado del producto, la identidad del vendedor y sus políticas." },
  { n: "02", title: "Paga una sola vez", text: "Añade productos de distintas tiendas y revisa el total antes de pagar." },
  { n: "03", title: "Sigue cada envío", text: "Cada vendedor prepara su paquete. Verás plazos y seguimiento por separado." },
];

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const { showcases, featuredProducts, newArrivals, bestSellers, deals, stores } = await getHomeData();

  const bestIds = new Set(bestSellers.map((product) => product.id));
  const dealList = (deals.length > 0 ? deals : featuredProducts).slice(0, 4);
  const arrivals = newArrivals.slice(0, 4);
  const heroCategory = showcases.find((category) => category.imageUrl) ?? showcases[0];
  const heroStore = stores[0];
  const badgeFor = (id: string) => (bestIds.has(id) ? "Más vendido" : undefined);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-16 px-4 pt-6 pb-16">
      {/* 1. Hero */}
      <section className="grid overflow-hidden rounded-3xl bg-neutral-950 text-white md:grid-cols-[1fr_1.05fr] dark:bg-card">
        <div className="flex flex-col justify-center gap-6 p-8 md:p-12">
          <span className="w-fit rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-strong">
            Tiendas y personas. Más posibilidades.
          </span>
          <h1 className="text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
            Lo que buscas,
            <br />
            con quien lo tiene.
          </h1>
          <p className="max-w-md text-base text-white/70">
            Descubre productos nuevos y de segunda mano. Compara, conoce al vendedor y compra todo
            en un mismo lugar.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/buscar" className={btnPrimary}>
              <ArrowRight className="size-4" />
              Explorar productos
            </Link>
            <Link href="/negocios" className={btnLight}>
              Conocer las tiendas
            </Link>
          </div>
          <p className="text-xs text-white/50">
            Identidad visible · Pago único · Seguimiento por tienda
          </p>
        </div>

        <div className="relative min-h-72 md:min-h-[440px]">
          {heroCategory?.imageUrl ? (
            <Image
              src={heroCategory.imageUrl}
              alt=""
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              className="object-cover"
            />
          ) : (
            <ImagePlaceholder className="absolute inset-0 from-neutral-700 to-neutral-900" />
          )}
          {heroStore ? (
            <Link
              href={`/negocio/${heroStore.slug}`}
              className="absolute right-4 bottom-4 left-4 rounded-xl bg-card p-4 text-card-foreground shadow-lg sm:right-auto sm:w-80"
            >
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {heroStore.name} · {heroStore.seller_type === "individual" ? "Particular" : "Profesional"}
              </p>
              <p className="mt-1 font-heading text-lg font-semibold">
                {heroStore.tagline ?? heroStore.name}
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-brand-strong">
                Visitar tienda
                <ArrowRight className="size-4" />
              </p>
            </Link>
          ) : heroCategory ? (
            <Link
              href={`/categoria/${heroCategory.slug}`}
              className="absolute right-4 bottom-4 left-4 rounded-xl bg-card p-4 text-card-foreground shadow-lg sm:right-auto sm:w-80"
            >
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Categoría destacada
              </p>
              <p className="mt-1 font-heading text-lg font-semibold">
                {pickLocale(heroCategory.name, locale)}
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-brand-strong">
                Ver categoría
                <ArrowRight className="size-4" />
              </p>
            </Link>
          ) : null}
        </div>
      </section>

      {/* 2. Franja de confianza */}
      <section className="-mt-8 grid gap-3 text-sm text-muted-foreground sm:grid-cols-3">
        {trust.map(({ icon: Icon, text }) => (
          <div key={text} className="flex items-center justify-center gap-2">
            <Icon className="size-5 text-brand-strong" />
            {text}
          </div>
        ))}
      </section>

      {/* 3. Categorías */}
      {showcases.length > 0 ? (
        <section>
          <SectionHeader
            title="Encuentra tu próxima buena compra"
            href="/buscar"
            linkLabel="Ver categorías"
          />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {showcases.map((category) => {
              const Icon = categoryIcon(category.slug);
              return (
                <Link
                  key={category.id}
                  href={`/categoria/${category.slug}`}
                  className="flex flex-col gap-4 rounded-2xl border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-foreground/5"
                >
                  <div className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand-strong">
                    <Icon className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{pickLocale(category.name, locale)}</p>
                    <p className="text-xs text-muted-foreground">
                      {category.productCount} {category.productCount === 1 ? "producto" : "productos"}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* 4. Buenas compras */}
      {dealList.length > 0 ? (
        <section>
          <SectionHeader
            title="Buenas compras, sin dar vueltas"
            subtitle="Selección por precio y disponibilidad. Condiciones visibles en cada producto."
            href="/buscar"
            linkLabel="Explorar ofertas"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {dealList.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                locale={locale}
                badge={badgeFor(product.id)}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* 5. Tiendas */}
      {stores.length > 0 ? (
        <section>
          <SectionHeader
            title="Detrás de cada producto, una tienda"
            subtitle="Destacadas por actividad reciente y opiniones de compradores. No son anuncios ni una garantía de calidad."
            href="/negocios"
            linkLabel="Todas las tiendas"
          />
          <div className="grid gap-4 md:grid-cols-3">
            {stores.map((store) => (
              <StoreCard key={store.id} store={store} />
            ))}
          </div>
        </section>
      ) : null}

      {/* 6. Segunda mano */}
      <section className="grid overflow-hidden rounded-3xl bg-brand-soft md:grid-cols-[1.1fr_1fr]">
        <ImagePlaceholder className="min-h-56 md:min-h-72" />
        <div className="flex flex-col justify-center gap-3 p-8 md:p-10">
          <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">
            Segunda mano, nuevas historias
          </p>
          <h2 className="text-3xl leading-tight font-semibold tracking-tight">
            Una buena compra
            <br />
            no siempre es nueva.
          </h2>
          <p className="text-muted-foreground">
            Estado, fotos y vendedor a la vista. Descubre piezas con mucho por ofrecer.
          </p>
          <Link href="/buscar" className={`${btnOutline} mt-2 w-fit`}>
            Explorar segunda mano
          </Link>
        </div>
      </section>

      {/* 7. Recién llegados */}
      {arrivals.length > 0 ? (
        <section>
          <SectionHeader
            title="Recién llegados a Omnara"
            subtitle="Nuevas incorporaciones del catálogo. Stock actualizado por cada vendedor."
            href="/buscar"
            linkLabel="Ver novedades"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {arrivals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                locale={locale}
                badge={badgeFor(product.id)}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* 8. Cómo funciona */}
      <section>
        <SectionHeader title="Muchas tiendas. Una forma sencilla de comprar." />
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.n} className="rounded-2xl border bg-card p-6">
              <p className="font-heading text-2xl font-semibold text-brand-strong">{step.n}</p>
              <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Información importa */}
      <section className="flex gap-4 rounded-2xl bg-brand-soft p-6">
        <ShieldCheck className="mt-1 size-7 shrink-0 text-brand-strong" />
        <div>
          <h3 className="text-xl font-semibold">La información importa. También después de comprar.</h3>
          <p className="mt-1 text-muted-foreground">
            Una compra genera un pedido principal y un subpedido por tienda. Recibirás envíos
            separados, con sus costos y políticas de devolución antes de pagar.
          </p>
          <Link
            href="/ayuda"
            className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand-strong hover:underline"
          >
            Cómo gestionamos pagos, incidencias y devoluciones
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* 10. Vender */}
      <section className="flex flex-col gap-6 rounded-3xl bg-neutral-950 p-8 text-white md:flex-row md:items-center md:justify-between md:p-10 dark:bg-card">
        <div className="max-w-xl">
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">
            Para particulares y profesionales
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">Tu próxima venta empieza aquí.</h2>
          <p className="mt-2 text-white/70">
            Usa tu misma cuenta para comprar y vender. Crea tu tienda, verifica tus datos y gestiona
            todo desde Seller Hub.
          </p>
        </div>
        <div className="flex flex-col items-center gap-2">
          <Link href="/vender" className={btnPrimary}>
            Empezar a vender
          </Link>
          <p className="max-w-[14rem] text-center text-xs text-white/50">
            Consulta requisitos y comisiones antes de registrarte.
          </p>
        </div>
      </section>

      {/* 11. Ayuda */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">¿Tienes alguna duda?</h2>
          <p className="text-sm text-muted-foreground">
            Encuentra respuestas sobre comprar, vender y gestionar tus pedidos.
          </p>
        </div>
        <Link href="/ayuda" className={btnOutline}>
          <MessageCircle className="size-4" />
          Ir al centro de ayuda
        </Link>
      </section>
    </main>
  );
}