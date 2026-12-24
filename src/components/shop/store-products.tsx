"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { pickLocale } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ProductCard, type ProductCardData } from "@/components/shop/product-card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type StoreProduct = ProductCardData & { created_at?: string };
type SortOption = "relevance" | "newest" | "price-asc" | "price-desc";

const PAGE_SIZE = 6;

const SORT_KEYS = {
  relevance: "sortRelevance",
  newest: "sortNewest",
  "price-asc": "sortPriceAsc",
  "price-desc": "sortPriceDesc",
} as const;

const mxn = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});

function FilterCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-card p-4">
      <p className="mb-3 text-sm font-semibold">{title}</p>
      {children}
    </div>
  );
}

export function StoreProducts({
  products,
  storeName,
  locale,
}: {
  products: StoreProduct[];
  storeName: string;
  locale: string;
}) {
  const t = useTranslations("storeProducts");
  const text = {
    prefix: t("sortPrefix"),
    relevance: t(SORT_KEYS.relevance),
    newest: t(SORT_KEYS.newest),
    "price-asc": t(SORT_KEYS["price-asc"]),
    "price-desc": t(SORT_KEYS["price-desc"]),
  };

  const highest = useMemo(() => {
    if (products.length === 0) return 100;
    const max = Math.max(...products.map((p) => p.base_price_mxn_cents));
    return Math.max(100, Math.ceil(max / 100));
  }, [products]);

  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortOption>("relevance");
  const [maxPrice, setMaxPrice] = useState(highest);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = products.filter(
      (product) =>
        product.base_price_mxn_cents / 100 <= maxPrice &&
        (!q || pickLocale(product.name, locale).toLowerCase().includes(q))
    );
    if (sort === "newest") {
      result = [...result].sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""));
    } else if (sort === "price-asc") {
      result = [...result].sort((a, b) => a.base_price_mxn_cents - b.base_price_mxn_cents);
    } else if (sort === "price-desc") {
      result = [...result].sort((a, b) => b.base_price_mxn_cents - a.base_price_mxn_cents);
    }
    return result;
  }, [products, query, maxPrice, sort, locale]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const items = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  function clearFilters() {
    setQuery("");
    setSort("relevance");
    setMaxPrice(highest);
    setPage(1);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      {/* Filtros */}
      <aside className="space-y-4">
        <h2 className="text-lg font-semibold">{t("filterTitle")}</h2>

        {/* TODO: listar categorías reales cuando los productos tengan categoría */}
        <FilterCard title={t("category")}>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <Checkbox checked disabled />
            {t("allCategories", { count: products.length })}
          </label>
        </FilterCard>

        <FilterCard title={t("price")}>
          <p className="text-sm">
            {mxn.format(0)} — {mxn.format(maxPrice)}
          </p>
          <input
            type="range"
            min={0}
            max={highest}
            value={maxPrice}
            onChange={(event) => {
              setMaxPrice(Number(event.target.value));
              setPage(1);
            }}
            aria-label={t("maxPrice")}
            className="mt-3 w-full accent-primary"
          />
          <p className="mt-2 text-xs text-muted-foreground">{t("priceHint")}</p>
        </FilterCard>

        {/* TODO: conectar cuando exista condición (nuevo / segunda mano) y stock */}
        <FilterCard title={t("condition")}>
          <div className="space-y-2 text-sm text-muted-foreground">
            <label className="flex items-center gap-2">
              <Checkbox checked disabled />
              {t("conditionNew", { count: products.length })}
            </label>
            <label className="flex items-center gap-2">
              <Checkbox disabled />
              {t("conditionUsed")}
            </label>
          </div>
          <p className="mt-4 mb-2 text-sm font-semibold text-foreground">{t("availability")}</p>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <Checkbox checked disabled />
            {t("inStockOnly")}
          </label>
        </FilterCard>

        <button
          type="button"
          onClick={clearFilters}
          className="text-sm font-medium text-brand-strong hover:underline"
        >
          {t("clearFilters")}
        </button>
      </aside>

      {/* Resultados */}
      <div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder={t("searchIn", { store: storeName })}
              aria-label={t("searchIn", { store: storeName })}
              className="h-11 rounded-xl pl-10"
            />
          </div>
          <Select
            value={sort}
            onValueChange={(value) => {
              setSort(value as SortOption);
              setPage(1);
            }}
          >
            <SelectTrigger className="h-11 w-full sm:w-60" aria-label={`${text.prefix}: ${text[sort]}`}>
              <SelectValue>
                {(value: SortOption) => `${text.prefix}: ${text[value]}`}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">{text.relevance}</SelectItem>
              <SelectItem value="newest">{text.newest}</SelectItem>
              <SelectItem value="price-asc">{text["price-asc"]}</SelectItem>
              <SelectItem value="price-desc">{text["price-desc"]}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          {t("summary", { total: filtered.length, shown: items.length, store: storeName })}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((product, index) => (
            <ProductCard key={product.id} product={product} locale={locale} eager={index < 2} />
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">
            {t("empty")}
          </p>
        ) : null}

        {pages > 1 ? (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={current === 1}
              onClick={() => setPage(current - 1)}
              className="h-10 rounded-lg border bg-card px-4 text-sm font-medium text-brand-strong transition-colors hover:bg-muted disabled:opacity-50"
            >
              {t("previous")}
            </button>
            {Array.from({ length: pages }, (_, index) => index + 1).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPage(n)}
                aria-current={n === current ? "page" : undefined}
                className={cn(
                  "size-9 rounded-full text-sm font-medium transition-colors",
                  n === current
                    ? "bg-brand-soft text-brand-strong"
                    : "text-muted-foreground hover:bg-muted"
                )}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              disabled={current === pages}
              onClick={() => setPage(current + 1)}
              className="h-10 rounded-lg border bg-card px-4 text-sm font-medium text-brand-strong transition-colors hover:bg-muted disabled:opacity-50"
            >
              {t("next")}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}