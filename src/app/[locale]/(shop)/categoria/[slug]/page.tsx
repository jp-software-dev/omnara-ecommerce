import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getCachedProductsByCategory } from "@/lib/supabase/queries";
import { pickLocale } from "@/lib/format";
import { CategoryFilters } from "@/components/shop/category-filters";
import { Showcase3D } from "@/components/shop/showcase-3d";
import { productLooks, toShowcasePieces } from "@/lib/showcase";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  const { category } = await getCachedProductsByCategory(slug).catch(() => ({ category: null }));
  if (!category) return {};
  return pageMetadata(locale, `/categoria/${slug}`, `${pickLocale(category.name, locale)} — Omnara`);
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;

  const { category, products } = await getCachedProductsByCategory(slug).catch(() => ({
    category: null,
    products: null,
  }));

  if (!category || !products) {
    notFound();
  }

  const en = locale === "en";
  const categoryName = pickLocale(category.name, locale);
  const looks = productLooks(toShowcasePieces(products, locale), en ? "View product" : "Ver producto");
  const heading = (
    <>
      <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
        {en ? "Category" : "Categoría"}
      </p>
      <h1 className="text-3xl md:text-[46px] md:leading-none">{categoryName}</h1>
    </>
  );

  return (
    <main className="w-full flex-1">
      {looks.length > 0 ? (
        <Showcase3D
          looks={looks}
          locale={locale}
          panelTitle={en ? "In this selection" : "En esta selección"}
          label={categoryName}
        >
          {heading}
        </Showcase3D>
      ) : null}
      <div className="mx-auto w-full max-w-7xl px-4 py-8 md:py-10">
        {looks.length === 0 ? <div className="mb-8 space-y-2">{heading}</div> : null}
        <CategoryFilters products={products} locale={locale} />
      </div>
    </main>
  );
}
