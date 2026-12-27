import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getCachedProductsByCategory } from "@/lib/supabase/queries";
import { pickLocale } from "@/lib/format";
import { CategoryFilters } from "@/components/shop/category-filters";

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

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:py-10">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">{locale === "en" ? "Category" : "Categoría"}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          {pickLocale(category.name, locale)}
        </h1>
      </div>
      <CategoryFilters products={products} locale={locale} />
    </main>
  );
}
