"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Json } from "@/lib/supabase/types";
import { BLUR_DATA_URL } from "@/lib/image";
import { pickLocale } from "@/lib/format";
import { useDisplayPrice } from "@/hooks/use-display-price";
import { WishlistButton } from "@/components/shop/wishlist-button";
import { CompareToggle } from "@/components/shop/compare-toggle";

export type ProductCardData = {
  id: string;
  slug: string;
  name: Json;
  base_price_mxn_cents: number;
  product_images: { url: string; position: number }[];
  /** The seller's business; null for products sold by Omnara itself. */
  businesses?: { name: string; slug: string } | null;
};

export function ProductCard({
  product,
  locale,
}: {
  product: ProductCardData;
  locale: string;
}) {
  const image = [...product.product_images].sort((a, b) => a.position - b.position)[0];
  const price = useDisplayPrice(product.base_price_mxn_cents, locale);
  const seller =
    product.businesses?.name ??
    (locale === "en" ? "Omnara · Official store" : "Omnara · Tienda oficial");

  return (
    <Link
      href={`/producto/${product.slug}`}
      className="group flex flex-col gap-3 rounded-2xl border bg-card p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-foreground/5"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
        {image ? (
          <Image
            src={image.url}
            alt={pickLocale(product.name, locale)}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : null}
        <WishlistButton
          productId={product.id}
          locale={locale}
          className="absolute right-2 top-2"
        />
        <CompareToggle
          productId={product.id}
          locale={locale}
          className="absolute bottom-2 left-2"
        />
      </div>
      <div className="space-y-1 px-1 pb-1">
        <p className="truncate leading-snug font-semibold">{pickLocale(product.name, locale)}</p>
        <p className="truncate text-sm text-brand-strong">{seller}</p>
        <p className="pt-1 text-xl font-semibold">{price}</p>
      </div>
    </Link>
  );
}