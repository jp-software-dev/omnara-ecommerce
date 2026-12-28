import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jsonLd, pageMetadata, localizedUrls } from "@/lib/seo";
import { ArrowRight, BadgeCheck, RotateCcw, Truck } from "lucide-react";
import {
  getCachedBusinessByOwnerId,
  getCachedProductBySlug,
  getProductQuestions,
  getProductReviews,
  getViewer,
  getCachedBusinessRatings,
  getReviewEligibility,
  getCachedSameModelFromOtherBusinesses,
  getCachedSimilarFromOtherBusinesses,
  getCachedRelatedProducts,
} from "@/lib/supabase/queries";
import { pickLocale } from "@/lib/format";
import { getCategoryAttributeFields } from "@/lib/category-attributes";
import { ProductGallery } from "@/components/shop/product-gallery";
import { ProductActions } from "@/components/shop/product-actions";
import { CompareToggle } from "@/components/shop/compare-toggle";
import { BusinessRatingBadge } from "@/components/shop/business-rating";
import { ProductQuestions } from "@/components/shop/product-questions";
import { ProductPrice } from "@/components/shop/product-price";
import { ProductReviews } from "@/components/shop/product-reviews";
import { ReviewForm } from "@/components/shop/review-form";
import { RelatedProducts } from "@/components/shop/related-products";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { ProductCard } from "@/components/shop/product-card";

const initialsOf = (name: string) =>
  name
    .split(/[\s·]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  const product = await getCachedProductBySlug(slug).catch(() => null);
  if (!product) return {};
  return pageMetadata(
    locale,
    `/producto/${slug}`,
    `${pickLocale(product.name, locale)} — Omnara`,
    pickLocale(product.description_short, locale),
    product.product_images?.[0]?.url
  );
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  const es = locale !== "en";

  const product = await getCachedProductBySlug(slug).catch(() => null);

  if (!product) {
    notFound();
  }

  const category = product.categories;
  const [reviews, questions, viewer, eligibility, similarOnly, sameModelElsewhere, relatedProducts, business] = await Promise.all([
    getProductReviews(product.id),
    getProductQuestions(product.id),
    getViewer(),
    getReviewEligibility(product.id),
    getCachedSimilarFromOtherBusinesses(product.category_id, product.id, product.vendor_id),
    getCachedSameModelFromOtherBusinesses(
      (product.attributes as Record<string, unknown> | null)?.modelo,
      product.id,
      product.vendor_id
    ),
    getCachedRelatedProducts(product.category_id, product.id, 10),
    product.vendor_id ? getCachedBusinessByOwnerId(product.vendor_id) : Promise.resolve(null),
  ]);

  // The exact same item (same model code) comes first, then similar products.
  const sameModelIds = new Set(sameModelElsewhere.map((item) => item.id));
  const similarElsewhere = [
    ...sameModelElsewhere,
    ...similarOnly.filter((item) => !sameModelIds.has(item.id)),
  ].slice(0, 4);
  const hasSameItem = sameModelElsewhere.length > 0;

  const sellerRating = business ? (await getCachedBusinessRatings([business.id])).get(business.id) : undefined;

  const attributeValues = (product.attributes as Record<string, string> | null) ?? {};
  const attributeFields = getCategoryAttributeFields(category?.slug).filter(
    (field) => attributeValues[field.key]
  );

  const productName = pickLocale(product.name, locale);
  const categoryName = category ? pickLocale(category.name, locale) : null;
  const descriptionShort = pickLocale(product.description_short, locale);
  const descriptionLong = pickLocale(product.description_long, locale);

  // Condición y precio de referencia (oferta)
  const used = product.item_condition === "used";
  const conditionLabel = used ? (es ? "Segunda mano" : "Used") : es ? "Nuevo" : "New";
  const onOffer =
    product.compare_at_price_mxn_cents != null &&
    product.compare_at_price_mxn_cents > product.base_price_mxn_cents;

  // Vendedor: datos reales de la tienda (o la tienda oficial si no hay negocio)
  const individual = business?.seller_type === "individual";
  const typeLabel = business
    ? individual
      ? es ? "Particular" : "Individual"
      : es ? "Profesional" : "Professional"
    : es ? "Tienda oficial" : "Official store";
  const verifiedLabel = business
    ? business.verified_at
      ? individual
        ? es ? "Identidad verificada" : "Identity verified"
        : es ? "Datos verificados" : "Verified data"
      : null
    : es ? "Empresa operadora" : "Operating company";
  const sellerLabel = [typeLabel, verifiedLabel].filter(Boolean).join(" · ");
  const location = business ? [business.city, business.state].filter(Boolean).join(", ") : "";

  const seller = business
    ? { name: business.name, slug: business.slug, initials: initialsOf(business.name), label: sellerLabel }
    : {
        name: es ? "Omnara · Tienda oficial" : "Omnara · Official store",
        slug: null,
        initials: "O",
        label: sellerLabel,
      };

  const prepMin = business?.shipping_prep_days_min ?? 1;
  const prepMax = business?.shipping_prep_days_max ?? 2;
  const prepDays = prepMin === prepMax ? `${prepMin}` : `${prepMin}–${prepMax}`;
  const returnDays = business?.return_window_days ?? 30;
  const sellerPaysReturn = business?.return_shipping_paid_by === "seller";

  const policy = {
    city: business?.city ?? null,
    prepDays,
    shippingCents: business?.shipping_cost_mxn_cents ?? null,
    returnDays,
    sellerPaysReturn,
  };

  // Calificación del producto calculada con las reseñas reales.
  const reviewCount = reviews.length;
  const avgRating =
    reviewCount > 0 ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount : null;

  const infoCards = [
    {
      icon: Truck,
      title: policy.city
        ? es ? `Envío desde ${policy.city}` : `Ships from ${policy.city}`
        : es ? "Envío" : "Shipping",
      text: es
        ? "Se envía dentro de las 24 horas posteriores al pago. El costo se calcula al pagar."
        : "Ships within 24 hours of payment. Cost calculated at checkout.",
    },
    {
      icon: RotateCcw,
      title: es ? `Devolución en ${returnDays} días` : `Returns within ${returnDays} days`,
      text: sellerPaysReturn
        ? es ? "El vendedor cubre el retorno." : "The seller covers return shipping."
        : es
          ? "El comprador asume el retorno por desistimiento."
          : "The buyer covers return shipping when withdrawing.",
    },
    {
      icon: BadgeCheck,
      title: es ? `Vendido por ${seller.name}` : `Sold by ${seller.name}`,
      text: sellerLabel,
    },
  ];

  const tab = "whitespace-nowrap pb-3 text-sm text-muted-foreground hover:text-foreground";

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "Product",
            name: productName,
            description: descriptionShort || undefined,
            image: product.product_images.map((image) => image.url),
            category: categoryName ?? undefined,
            offers: {
              "@type": "Offer",
              url: localizedUrls(`/producto/${slug}`)[es ? "es" : "en"],
              priceCurrency: "MXN",
              price: (product.base_price_mxn_cents / 100).toFixed(2),
              availability: product.product_variants.some((variant) => variant.stock_quantity > 0)
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
              itemCondition: used ? "https://schema.org/UsedCondition" : "https://schema.org/NewCondition",
            },
          }),
        }}
      />
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/">{es ? "Inicio" : "Home"}</Link>} />
          </BreadcrumbItem>
          {category ? (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink
                  render={
                    <Link href={`/categoria/${category.slug}`}>{categoryName}</Link>
                  }
                />
              </BreadcrumbItem>
            </>
          ) : null}
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{productName}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Galería + compra */}
      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_1fr]">
        <ProductGallery
          images={product.product_images}
          productName={productName}
          badge={conditionLabel}
        />

        <div className="space-y-5">
          <div>
            <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">
              {seller.name}
              {categoryName ? ` · ${categoryName}` : ""}
            </p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-balance">
              {productName}
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              {avgRating !== null
                ? `★ ${avgRating.toFixed(1).replace(".", ",")} / 5 · ${reviewCount} ${
                    es ? "opiniones del producto" : "product reviews"
                  }`
                : es
                  ? "Sin opiniones todavía"
                  : "No reviews yet"}
            </p>
            <CompareToggle productId={product.id} locale={locale} className="mt-3" />
            <p className="mt-5 flex flex-wrap items-baseline gap-x-3 font-heading text-4xl font-semibold">
              <ProductPrice mxnCents={product.base_price_mxn_cents} locale={locale} />
              {onOffer ? (
                <span className="text-xl font-normal text-muted-foreground line-through">
                  <ProductPrice mxnCents={product.compare_at_price_mxn_cents as number} locale={locale} />
                </span>
              ) : null}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {es
                ? "Precio de demostración · Envío calculado al pagar"
                : "Demo price · Shipping calculated at checkout"}
            </p>
            {product.condition_note ? (
              <p className="mt-3 text-sm">
                <span className="text-muted-foreground">{es ? "Estado:" : "Condition:"}</span>{" "}
                {conditionLabel} · {product.condition_note}
              </p>
            ) : null}
          </div>

          <ProductActions
            variants={product.product_variants}
            locale={locale}
            productId={product.id}
            productSlug={product.slug}
            productName={productName}
            productImage={
              [...product.product_images].sort((a, b) => a.position - b.position)[0]?.url ??
              null
            }
            unitPriceMxnCents={product.base_price_mxn_cents}
            categorySlug={category?.slug}
            condition={product.item_condition}
            vendorId={product.vendor_id}
            seller={seller}
            policy={policy}
            sellerRating={
              business ? <BusinessRatingBadge rating={sellerRating} locale={locale} /> : null
            }
          />
        </div>
      </div>

      {/* Tarjetas de información */}
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {infoCards.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl border bg-card p-5">
            <p className="flex items-center gap-2 font-semibold text-brand-strong">
              <Icon className="size-4" />
              {title}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>

      {/* Pestañas + vendedor */}
      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_360px]">
        <div>
          <nav className="flex gap-6 overflow-x-auto border-b">
            <a
              href="#descripcion"
              className="-mb-px whitespace-nowrap border-b-2 border-primary pb-3 text-sm font-semibold text-brand-strong"
            >
              {es ? "Descripción" : "Description"}
            </a>
            {attributeFields.length > 0 ? (
              <a href="#especificaciones" className={tab}>
                {es ? "Especificaciones" : "Specifications"}
              </a>
            ) : null}
            <a href="#opiniones" className={tab}>
              {es ? "Opiniones" : "Reviews"} ({reviewCount})
            </a>
          </nav>

          <section id="descripcion" className="scroll-mt-32 pt-6">
            {descriptionShort ? (
              <h2 className="text-2xl font-semibold tracking-tight">{descriptionShort}</h2>
            ) : null}
            {descriptionLong ? (
              <p className="mt-4 leading-relaxed whitespace-pre-line text-muted-foreground">
                {descriptionLong}
              </p>
            ) : null}
          </section>

          {attributeFields.length > 0 ? (
            <section
              id="especificaciones"
              className="mt-8 scroll-mt-32 rounded-2xl border bg-card p-6"
            >
              <h2 className="text-xl font-semibold">{es ? "Especificaciones" : "Specifications"}</h2>
              <dl className="mt-4 grid grid-cols-2 gap-6 md:grid-cols-4">
                {attributeFields.map((field) => (
                  <div key={field.key}>
                    <dt className="text-xs text-muted-foreground">
                      {field.label[es ? "es" : "en"]}
                    </dt>
                    <dd className="mt-1 font-medium">{attributeValues[field.key]}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
        </div>

        <aside className="h-fit rounded-2xl border bg-card p-6 lg:sticky lg:top-32">
          <h2 className="text-xl font-semibold">{es ? "Conoce al vendedor" : "Meet the seller"}</h2>
          <div className="mt-5 flex items-start gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-soft font-heading font-semibold text-brand-strong">
              {seller.initials}
            </div>
            <div className="min-w-0">
              <p className="text-lg font-semibold text-brand-strong">{seller.name}</p>
              <p className="text-xs text-muted-foreground">{sellerLabel}</p>
              {business ? (
                <div className="mt-1 text-xs text-muted-foreground">
                  <BusinessRatingBadge rating={sellerRating} locale={locale} />
                  {location ? ` · ${location}` : ""}
                </div>
              ) : null}
            </div>
          </div>
          {business?.description ? (
            <p className="mt-4 text-sm text-muted-foreground">{business.description}</p>
          ) : null}
          {business?.verified_at ? (
            <>
              <span className="mt-4 inline-block rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-strong">
                {individual
                  ? es ? "Identidad verificada" : "Identity verified"
                  : es ? "Datos profesionales verificados" : "Verified professional data"}
              </span>
              <p className="mt-3 text-xs text-muted-foreground">
                {es
                  ? "La verificación confirma la identidad, no certifica la calidad del producto."
                  : "Verification confirms identity; it does not certify product quality."}
              </p>
            </>
          ) : null}
          {business ? (
            <Link
              href={`/negocio/${business.slug}`}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "mt-5 w-full text-brand-strong"
              )}
            >
              {es ? "Visitar" : "Visit"} {business.name}
              <ArrowRight className="size-4" />
            </Link>
          ) : null}
        </aside>
      </div>

      {/* Opiniones */}
      <section id="opiniones" className="mt-14 scroll-mt-32">
        <h2 className="text-2xl font-semibold tracking-tight">
          {es ? "Lo que cuentan quienes ya la tienen" : "What owners say"}
        </h2>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">
          {es
            ? "Opiniones de compra verificada sobre este producto, no sobre el vendedor."
            : "Verified-purchase reviews about this product, not the seller."}
        </p>
        <ProductReviews reviews={reviews} locale={locale} />
        {eligibility === "can_review" ? (
          <ReviewForm productId={product.id} locale={locale} />
        ) : (
          <p className="mt-6 rounded-2xl border bg-card p-4 text-sm text-muted-foreground">
            {eligibility === "anonymous" ? (
              <>
                {es
                  ? "Solo quienes compraron este producto pueden reseñarlo. "
                  : "Only customers who bought this product can review it. "}
                <Link href="/login" className="font-medium text-foreground underline underline-offset-4">
                  {es ? "Inicia sesión" : "Sign in"}
                </Link>
              </>
            ) : eligibility === "already_reviewed" ? (
              es ? "Ya reseñaste este producto." : "You already reviewed this product."
            ) : es ? (
              "Solo quienes compraron este producto pueden reseñarlo. Las reseñas de compradores llevan la marca de compra verificada."
            ) : (
              "Only customers who bought this product can review it. Reviews from buyers carry the Verified purchase badge."
            )}
          </p>
        )}
      </section>

      <section id="preguntas" className="mt-14 scroll-mt-32">
        <ProductQuestions
          questions={questions}
          productId={product.id}
          locale={locale}
          signedIn={!!viewer}
          canAnswer={!!viewer && (viewer.role === "admin" || product.vendor_id === viewer.id)}
        />
      </section>

      {similarElsewhere.length > 0 ? (
        <section className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                {hasSameItem
                  ? es
                    ? "El mismo artículo en otros negocios"
                    : "Same item at other businesses"
                  : es
                    ? "Compara con otros negocios"
                    : "Compare with other businesses"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {hasSameItem
                  ? es
                    ? "Mismo código de modelo en otros negocios, y luego productos similares, del más barato al más caro."
                    : "Same model code sold by other businesses, then similar products, cheapest first."
                  : es
                    ? "Productos similares de esta categoría vendidos por otros negocios, del más barato al más caro."
                    : "Similar products in this category sold by other businesses, cheapest first."}
              </p>
            </div>
            <Link
              href={`/comparar?ids=${[product.id, ...similarElsewhere.map((p) => p.id)].join(",")}`}
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-strong hover:underline"
            >
              {es ? "Comparar todos lado a lado" : "Compare all side by side"}
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {similarElsewhere.map((item) => (
              <ProductCard key={item.id} product={item} locale={locale} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-16">
        <RelatedProducts products={relatedProducts} locale={locale} />
      </div>
    </main>
  );
}