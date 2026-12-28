import { pageTitle } from "@/lib/page-title";
import { SearchX } from "lucide-react";
import { ProductCard } from "@/components/shop/product-card";
import { Link } from "@/i18n/navigation";
import { CATALOG_FILTERS, matchesCatalogFilter, parseCatalogFilter } from "@/lib/catalog-filter";
import { getCachedSearchProducts } from "@/lib/supabase/queries";
import { cn } from "@/lib/utils";

// Resultados por página: solo se envían al navegador las tarjetas de la página actual.
const PAGE_SIZE = 24;

export const generateMetadata = pageTitle("Buscar productos", "Search products");

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; filtro?: string; pagina?: string }>;
}) {
  const { locale } = await params;
  const { q = "", filtro, pagina } = await searchParams;
  const filter = parseCatalogFilter(filtro);
  const found = await getCachedSearchProducts(q);
  const products = found.filter((product) => matchesCatalogFilter(product, filter));
  const pages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(pagina)) || 1));
  const visible = products.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const countFor = (key: (typeof CATALOG_FILTERS)[number] | null) =>
    found.filter((product) => matchesCatalogFilter(product, key)).length;

  const en = locale === "en";
  const labels = {
    ofertas: en ? "Deals" : "Ofertas",
    usado: en ? "Second-hand" : "Segunda mano",
    oficial: en ? "Official store" : "Tienda oficial",
  };
  const title = q
    ? en ? "Search results" : "Resultados de búsqueda"
    : filter ? labels[filter] : en ? "All products" : "Todos los productos";
  const empty = q
    ? en ? `No products found for "${q}".` : `No encontramos productos para "${q}".`
    : en ? "There are no products here yet." : "Todavía no hay productos en esta sección.";

  const chips = [
    { key: null, label: en ? "All" : "Todo" },
    ...CATALOG_FILTERS.map((key) => ({ key, label: labels[key] })),
  ];
  const chipHref = (key: string | null) => {
    const query = new URLSearchParams();
    if (q) query.set("q", q);
    if (key) query.set("filtro", key);
    const text = query.toString();
    return text ? `/buscar?${text}` : "/buscar";
  };

  const pageHref = (n: number) => {
    const base = chipHref(filter);
    return n === 1 ? base : `${base}${base.includes("?") ? "&" : "?"}pagina=${n}`;
  };
  const pageLink = "rounded-lg border bg-card px-4 py-2 text-sm font-medium hover:bg-muted";

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:py-10">
      <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">
        {en ? "Catalog" : "Catálogo"}
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        {title}
        {q ? <span className="text-muted-foreground"> — &ldquo;{q}&rdquo;</span> : null}
      </h1>

      <nav aria-label={en ? "Filters" : "Filtros"} className="mt-5 flex flex-wrap gap-2">
        {chips.map((chip) => (
          <Link
            key={chip.label}
            href={chipHref(chip.key)}
            aria-current={filter === chip.key ? "page" : undefined}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              filter === chip.key
                ? "border-brand bg-brand text-brand-foreground"
                : "bg-card hover:bg-brand-soft"
            )}
          >
            {chip.label} <span className="tabular-nums">({countFor(chip.key)})</span>
          </Link>
        ))}
      </nav>

      {products.length === 0 ? (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border bg-card p-10 text-center">
          <SearchX className="size-10 text-muted-foreground" />
          <p className="text-muted-foreground">{empty}</p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
          {visible.map((product, index) => (
            <ProductCard key={product.id} product={product} locale={locale} eager={index < 2} />
          ))}
        </div>
      )}

      {pages > 1 ? (
        <nav aria-label={en ? "Pagination" : "Paginación"} className="mt-10 flex items-center justify-center gap-4">
          {page > 1 ? (
            <Link href={pageHref(page - 1)} className={pageLink}>
              {en ? "Previous" : "Anterior"}
            </Link>
          ) : null}
          <span className="text-sm text-muted-foreground tabular-nums">
            {en ? "Page" : "Página"} {page} {en ? "of" : "de"} {pages}
          </span>
          {page < pages ? (
            <Link href={pageHref(page + 1)} className={pageLink}>
              {en ? "Next" : "Siguiente"}
            </Link>
          ) : null}
        </nav>
      ) : null}
    </main>
  );
}
