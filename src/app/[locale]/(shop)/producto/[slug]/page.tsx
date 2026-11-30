import { notFound } from "next/navigation";
import { ArrowRight, BadgeCheck, RotateCcw, Truck } from "lucide-react";
import {
  getBusinessBySlug,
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
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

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
  const sellerDetails = business ? await getBusinessBySlug(business.slug) : null;

  const attributeValues = (product.attributes as Record<string, string> | null) ?? {};
  const attributeFields = getCategoryAttributeFields(category?.slug).filter(
    (field) => attributeValues[field.key]
  );

  const productName = pickLocale(product.name, locale);
  const categoryName = category ? pickLocale(category.name, locale) : null;
  const descriptionShort = pickLocale(product.description_short, locale);
  const descriptionLong = pickLocale(product.description_long, locale);

  const seller = business
    ? { name: business.name, slug: business.slug, initials: initialsOf(business.name) }
    : {
        name: es ? "Omnara · Tienda oficial" : "Omnara · Official store",
        slug: null,
        initials: "O",
      };

  // Calificación del producto calculada con las reseñas reales.
  const reviewCount = reviews.length;
  const avgRating =
    reviewCount > 0 ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount : null;

  const tab = "whitespace-nowrap pb-3 text-sm text-muted-foreground hover:text-foreground";

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-16">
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
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <ProductGallery
          images={product.product_images}
          productName={productName}
          badge={es ? "Nuevo" : "New"}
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
            <p className="mt-5 font-heading text-4xl font-semibold">
              <ProductPrice mxnCents={product.base_price_mxn_cents} locale={locale} />
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {es
                ? "IVA incluido · Envío calculado según destino"
                : "VAT included · Shipping calculated by destination"}
            </p>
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
            vendorId={product.vendor_id}
            categorySlug={category?.slug}
            seller={seller}
            sellerRating={
              business ? <BusinessRatingBadge rating={sellerRating} locale={locale} /> : null
            }
          />
        </div>
      </div>

      {/* Tarjetas de información (datos falsos) */}
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {[
          { icon: Truck, title: "Envío a Ciudad de México", text: "$99 · Entrega estimada en 3–5 días hábiles" },
          { icon: RotateCcw, title: "Devolución en 14 días", text: "El comprador asume el retorno por desistimiento." },
          { icon: BadgeCheck, title: `Vendido por ${seller.name}`, text: "Profesional · Identidad verificada" },
        ].map(({ icon: Icon, title, text }) => (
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
      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_360px]">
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
              <p className="text-xs text-muted-foreground">Profesional · Datos verificados</p>
              {business ? (
                <div className="mt-1 text-xs">
                  <BusinessRatingBadge rating={sellerRating} locale={locale} />
                </div>
              ) : null}
            </div>
          </div>
          {sellerDetails?.description ? (
  <p className="mt-4 text-sm text-muted-foreground">{sellerDetails.description}</p>
) : null}
          <span className="mt-4 inline-block rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-strong">
            Datos profesionales verificados
          </span>
          <p className="mt-3 text-xs text-muted-foreground">
            La verificación confirma la identidad, no certifica la calidad del producto.
          </p>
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

      {/* Opiniones (con los componentes actuales hasta ver su código) */}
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