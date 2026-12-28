"use client";

import { useMemo, useState } from "react";
import type { Json } from "@/lib/supabase/types";
import { ProductCard, type ProductCardData } from "@/components/shop/product-card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Variant = { size: string | null; color: string | null; stock_quantity: number };

type Product = ProductCardData & {
  id: string;
  description_short: Json;
  product_variants: Variant[];
  attributes: Json;
  created_at: string;
};

type SortOption = "newest" | "relevance" | "price-asc" | "price-desc";

const SORT_LABELS: Record<string, Record<SortOption, string>> = {
  es: {
    newest: "Lo más nuevo",
    relevance: "Relevancia",
    "price-asc": "Precio: menor a mayor",
    "price-desc": "Precio: mayor a menor",
  },
  en: {
    newest: "Newest",
    relevance: "Relevance",
    "price-asc": "Price: low to high",
    "price-desc": "Price: high to low",
  },
};

// Tarjetas que se dibujan de una vez; el resto entra con "Ver más".
const PAGE_SIZE = 24;

const GENDER_OPTIONS = ["Hombre", "Mujer", "Unisex"] as const;

// Products sold by Omnara itself have no business; they share this filter key.
const OMNARA_SELLER = "__omnara";
const sellerKeyOf = (product: ProductCardData) => product.businesses?.slug ?? OMNARA_SELLER;

export function CategoryFilters({
  products,
  locale,
}: {
  products: Product[];
  locale: string;
}) {
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedGenders, setSelectedGenders] = useState<string[]>([]);
  const [selectedSellers, setSelectedSellers] = useState<string[]>([]);
  const [sort, setSort] = useState<SortOption>("relevance");
  const [shown, setShown] = useState(PAGE_SIZE);

  const genderOf = (product: Product) =>
    (product.attributes as Record<string, string> | null)?.genero ?? null;

  const { colors, sizes, hasGenderData } = useMemo(() => {
    const colorSet = new Set<string>();
    const sizeSet = new Set<string>();
    let genderFound = false;
    for (const product of products) {
      for (const variant of product.product_variants) {
        if (variant.color) colorSet.add(variant.color);
        if (variant.size) sizeSet.add(variant.size);
      }
      if (genderOf(product)) genderFound = true;
    }
    return { colors: [...colorSet].sort(), sizes: [...sizeSet].sort(), hasGenderData: genderFound };
  }, [products]);

  // Only worth showing when the category actually mixes several sellers.
  const sellers = useMemo(() => {
    const byKey = new Map<string, string>();
    for (const product of products) {
      byKey.set(sellerKeyOf(product), product.businesses?.name ?? "Omnara");
    }
    return byKey.size > 1
      ? [...byKey.entries()].map(([key, name]) => ({ key, name })).sort((a, b) => a.name.localeCompare(b.name))
      : [];
  }, [products]);

  const filtered = useMemo(() => {
    let result = products.filter((product) => {
      const matchesColor =
        selectedColors.length === 0 ||
        product.product_variants.some((v) => v.color && selectedColors.includes(v.color));
      const matchesSize =
        selectedSizes.length === 0 ||
        product.product_variants.some((v) => v.size && selectedSizes.includes(v.size));
      const matchesGender =
        selectedGenders.length === 0 || selectedGenders.includes(genderOf(product) ?? "");
      const matchesSeller =
        selectedSellers.length === 0 || selectedSellers.includes(sellerKeyOf(product));
      return matchesColor && matchesSize && matchesGender && matchesSeller;
    });

    if (sort === "newest") {
      result = [...result].sort((a, b) => b.created_at.localeCompare(a.created_at));
    } else if (sort === "price-asc") {
      result = [...result].sort((a, b) => a.base_price_mxn_cents - b.base_price_mxn_cents);
    } else if (sort === "price-desc") {
      result = [...result].sort((a, b) => b.base_price_mxn_cents - a.base_price_mxn_cents);
    }

    return result;
  }, [products, selectedColors, selectedSizes, selectedGenders, selectedSellers, sort]);

  function toggle(list: string[], value: string, setList: (v: string[]) => void) {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  }

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-[240px_1fr]">
      <aside className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {filtered.length} {locale === "en" ? "results" : "resultados"}
          </p>
        </div>

        <Select value={sort} onValueChange={(value) => setSort(value as SortOption)}>
          <SelectTrigger className="h-11 w-full" aria-label={SORT_LABELS[locale][sort]}>
            <SelectValue>{(value: SortOption) => SORT_LABELS[locale][value]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">
              {locale === "en" ? "Newest" : "Lo más nuevo"}
            </SelectItem>
            <SelectItem value="relevance">
              {locale === "en" ? "Relevance" : "Relevancia"}
            </SelectItem>
            <SelectItem value="price-asc">
              {locale === "en" ? "Price: low to high" : "Precio: menor a mayor"}
            </SelectItem>
            <SelectItem value="price-desc">
              {locale === "en" ? "Price: high to low" : "Precio: mayor a menor"}
            </SelectItem>
          </SelectContent>
        </Select>

        <Accordion
          className="rounded-2xl border bg-card px-4"
          multiple
          defaultValue={[
            ...(colors.length > 0 ? ["color"] : []),
            ...(sizes.length > 0 ? ["size"] : []),
            ...(hasGenderData ? ["gender"] : []),
            ...(sellers.length > 0 ? ["seller"] : []),
          ]}
        >
          {sellers.length > 0 ? (
            <AccordionItem value="seller">
              <AccordionTrigger>{locale === "en" ? "Seller" : "Vendedor"}</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-2">
                  {sellers.map((seller) => (
                    <label key={seller.key} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={selectedSellers.includes(seller.key)}
                        onCheckedChange={() => toggle(selectedSellers, seller.key, setSelectedSellers)}
                      />
                      {seller.name}
                    </label>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ) : null}

          {hasGenderData ? (
            <AccordionItem value="gender">
              <AccordionTrigger>{locale === "en" ? "Gender" : "Género"}</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-2">
                  {GENDER_OPTIONS.map((gender) => (
                    <label key={gender} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={selectedGenders.includes(gender)}
                        onCheckedChange={() => toggle(selectedGenders, gender, setSelectedGenders)}
                      />
                      {gender}
                    </label>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ) : null}

          {colors.length > 0 ? (
            <AccordionItem value="color">
              <AccordionTrigger>{locale === "en" ? "Color" : "Color"}</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-2">
                  {colors.map((color) => (
                    <label key={color} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={selectedColors.includes(color)}
                        onCheckedChange={() => toggle(selectedColors, color, setSelectedColors)}
                      />
                      {color}
                    </label>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ) : null}

          {sizes.length > 0 ? (
            <AccordionItem value="size">
              <AccordionTrigger>{locale === "en" ? "Size" : "Talla"}</AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => {
                    const active = selectedSizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggle(selectedSizes, size, setSelectedSizes)}
                        className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                          active ? "border-brand-strong bg-brand-soft font-semibold text-brand-strong" : "hover:bg-muted"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </AccordionContent>
            </AccordionItem>
          ) : null}
        </Accordion>
      </aside>

      <div className="grid grid-cols-2 content-start gap-4 sm:grid-cols-3 sm:gap-6">
        {filtered.slice(0, shown).map((product, index) => (
          <ProductCard key={product.id} product={product} locale={locale} eager={index < 2} />
        ))}
        {filtered.length > shown ? (
          <button
            type="button"
            onClick={() => setShown(shown + PAGE_SIZE)}
            className="col-span-full mx-auto h-11 border bg-card px-6 text-sm font-medium hover:bg-muted"
          >
            {locale === "en" ? "Show more" : "Ver más"}
          </button>
        ) : null}
        {filtered.length === 0 ? (
          <p className="col-span-full rounded-2xl border bg-card p-10 text-center text-sm text-muted-foreground">
            {locale === "en"
              ? "No products match these filters."
              : "No hay productos con estos filtros."}
          </p>
        ) : null}
      </div>
    </div>
  );
}
