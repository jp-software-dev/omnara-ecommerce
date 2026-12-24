import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  CreditCard,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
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
  "inline-flex h-11 items-center justify-center rounded-lg bg-white px-5 text-sm font-semibold text-link transition-colors hover:bg-white/90";
const btnOutline =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted";

const trust = [
  { icon: BadgeCheck, key: "trustSeller" },
  { icon: CreditCard, key: "trustPay" },
  { icon: PackageCheck, key: "trustShipping" },
] as const;

const steps = [
  { n: "01", title: "step1Title", text: "step1Text" },
  { n: "02", title: "step2Title", text: "step2Text" },
  { n: "03", title: "step3Title", text: "step3Text" },
] as const;

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("landing");
  const { showcases, featuredProducts, newArrivals, bestSellers, deals, stores, usedCount } = await getHomeData();

  const bestIds = new Set(bestSellers.map((product) => product.id));
  const dealList = (deals.length > 0 ? deals : featuredProducts).slice(0, 4);
  const arrivals = newArrivals.slice(0, 4);
  const heroCategory = showcases.find((category) => category.imageUrl) ?? showcases[0];
  const heroStore = stores[0];
  const badgeFor = (id: string) => (bestIds.has(id) ? t("bestSeller") : undefined);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-16 px-4 pt-6 pb-16">
      {/* 1. Hero */}
      <section className="grid overflow-hidden rounded-3xl bg-brand text-brand-foreground md:grid-cols-[1fr_1.05fr]">
        <div className="flex flex-col justify-center gap-6 p-8 md:p-12">
          <span className="w-fit rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-strong">
            {t("heroTag")}
          </span>
          <h1 className="text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
            {t("heroTitleLine1")}
            <br />
            {t("heroTitleLine2")}
          </h1>
          <p className="max-w-md text-base text-white/85">
            {t("heroText")}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/buscar" className={btnPrimary}>
              <ArrowRight className="size-4" />
              {t("exploreProducts")}
            </Link>
            <Link href="/negocios" className={btnLight}>
              {t("meetStores")}
            </Link>
          </div>
          <p className="text-xs text-white/80">
            {t("heroFootnote")}
          </p>
        </div>

        <div className="relative min-h-72 md:min-h-[440px]">
          {heroCategory?.imageUrl ? (
            <Image
              src={heroCategory.imageUrl}
              alt=""
              fill
              loading="eager"
              fetchPriority="high"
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
              <p className="text-xs font-medium tracking-wide text-brand-strong uppercase">
                {heroStore.name} · {heroStore.seller_type === "individual" ? t("individual") : t("professional")}
              </p>
              <p className="mt-1 font-heading text-lg font-semibold">
                {heroStore.tagline ?? heroStore.name}
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-link">
                {t("visitStore")}
                <ArrowRight className="size-4" />
              </p>
            </Link>
          ) : heroCategory ? (
            <Link
              href={`/categoria/${heroCategory.slug}`}
              className="absolute right-4 bottom-4 left-4 rounded-xl bg-card p-4 text-card-foreground shadow-lg sm:right-auto sm:w-80"
            >
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {t("featuredCategory")}
              </p>
              <p className="mt-1 font-heading text-lg font-semibold">
                {pickLocale(heroCategory.name, locale)}
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-link">
                {t("seeCategory")}
                <ArrowRight className="size-4" />
              </p>
            </Link>
          ) : null}
        </div>
      </section>

      {/* 2. Franja de confianza */}
      <section className="-mt-8 grid gap-3 text-sm text-muted-foreground sm:grid-cols-3">
        {trust.map(({ icon: Icon, key }) => (
          <div key={key} className="flex items-center justify-center gap-2">
            <Icon className="size-5 text-brand-strong" />
            {t(key)}
          </div>
        ))}
      </section>

      {/* 3. Categorías */}
      {showcases.length > 0 ? (
        <section>
          <SectionHeader
            title={t("categoriesTitle")}
            href="/buscar"
            linkLabel={t("seeCategories")}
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
                      {t("productCount", { count: category.productCount })}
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
            title={t("dealsTitle")}
            subtitle={t("dealsSubtitle")}
            href="/buscar?filtro=ofertas"
            linkLabel={t("exploreDeals")}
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
            title={t("storesTitle")}
            subtitle={t("storesSubtitle")}
            href="/negocios"
            linkLabel={t("allStores")}
          />
          <div className="grid gap-4 md:grid-cols-3">
            {stores.map((store) => (
              <StoreCard key={store.id} store={store} />
            ))}
          </div>
        </section>
      ) : null}

      {/* 6. Segunda mano: solo si ya hay productos usados publicados */}
      {usedCount > 0 ? (
      <section className="grid overflow-hidden rounded-3xl bg-brand-soft md:grid-cols-[1.1fr_1fr]">
        <ImagePlaceholder className="min-h-56 md:min-h-72" />
        <div className="flex flex-col justify-center gap-3 p-8 md:p-10">
          <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">
            {t("usedTag")}
          </p>
          <h2 className="text-3xl leading-tight font-semibold tracking-tight">
            {t("usedTitleLine1")}
            <br />
            {t("usedTitleLine2")}
          </h2>
          <p className="text-muted-foreground">
            {t("usedText")}
          </p>
          <Link href="/buscar?filtro=usado" className={`${btnOutline} mt-2 w-fit`}>
            {t("exploreUsed")}
          </Link>
        </div>
      </section>
      ) : null}

      {/* 7. Recién llegados */}
      {arrivals.length > 0 ? (
        <section>
          <SectionHeader
            title={t("arrivalsTitle")}
            subtitle={t("arrivalsSubtitle")}
            href="/buscar"
            linkLabel={t("seeArrivals")}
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
        <SectionHeader title={t("howTitle")} />
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.n} className="rounded-2xl border bg-card p-6">
              <p className="font-heading text-2xl font-semibold text-link">{step.n}</p>
              <h3 className="mt-3 text-lg font-semibold">{t(step.title)}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t(step.text)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Información importa */}
      <section className="flex gap-4 rounded-2xl bg-info-soft p-6">
        <ShieldCheck className="mt-1 size-7 shrink-0 text-brand-strong" />
        <div>
          <h3 className="text-xl font-semibold">{t("infoTitle")}</h3>
          <p className="mt-1 text-muted-foreground">
            {t("infoText")}
          </p>
          <Link
            href="/ayuda"
            className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-link hover:underline"
          >
            {t("infoLink")}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* 10. Vender */}
      <section className="flex flex-col gap-6 rounded-3xl bg-brand p-8 text-brand-foreground md:flex-row md:items-center md:justify-between md:p-10">
        <div className="max-w-xl">
          <p className="text-xs font-semibold tracking-wide text-white/85 uppercase">
            {t("sellTag")}
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">{t("sellTitle")}</h2>
          <p className="mt-2 text-white/85">
            {t("sellText")}
          </p>
        </div>
        <div className="flex flex-col items-center gap-2">
          <Link href="/vender" className={btnPrimary}>
            {t("sellCta")}
          </Link>
          <p className="max-w-[14rem] text-center text-xs text-white/80">
            {t("sellNote")}
          </p>
        </div>
      </section>

      {/* 11. Ayuda */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">{t("helpTitle")}</h2>
          <p className="text-sm text-muted-foreground">
            {t("helpText")}
          </p>
        </div>
        <Link href="/ayuda" className={btnOutline}>
          <MessageCircle className="size-4" />
          {t("helpCta")}
        </Link>
      </section>
    </main>
  );
}