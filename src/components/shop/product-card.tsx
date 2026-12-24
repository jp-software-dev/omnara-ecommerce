// "use client";

// import Image from "next/image";
// import { Star } from "lucide-react";
// import { Link } from "@/i18n/navigation";
// import type { Json } from "@/lib/supabase/types";
// import { BLUR_DATA_URL } from "@/lib/image";
// import { pickLocale } from "@/lib/format";
// import { useDisplayPrice } from "@/hooks/use-display-price";
// import { WishlistButton } from "@/components/shop/wishlist-button";
// import { CompareToggle } from "@/components/shop/compare-toggle";

// export type ProductCardData = {
//   id: string;
//   slug: string;
//   name: Json;
//   base_price_mxn_cents: number;
//   product_images: { url: string; position: number }[];
//   /** The seller's business; null for products sold by Omnara itself. */
//   businesses?: { name: string; slug: string } | null;
//   /** "new" or "used". */
//   item_condition?: string | null;
//   /** Reference ("before") price, only when the product is on offer. */
//   compare_at_price_mxn_cents?: number | null;
//   rating?: { avg: number; count: number } | null;
// };

// export function ProductCard({
//   product,
//   locale,
//   badge,
// }: {
//   product: ProductCardData;
//   locale: string;
//   /** Small pill over the photo, e.g. "Más vendido". */
//   badge?: string;
// }) {
//   const en = locale === "en";
//   const image = [...product.product_images].sort((a, b) => a.position - b.position)[0];
//   const price = useDisplayPrice(product.base_price_mxn_cents, locale);
//   const comparePrice = useDisplayPrice(product.compare_at_price_mxn_cents ?? 0, locale);
//   const onOffer =
//     product.compare_at_price_mxn_cents != null &&
//     product.compare_at_price_mxn_cents > product.base_price_mxn_cents;
//   const used = product.item_condition === "used";
//   const conditionLabel = used ? (en ? "Used" : "Segunda mano") : en ? "New" : "Nuevo";
//   const pill = badge ?? (used ? conditionLabel : undefined);
//   const seller =
//     product.businesses?.name ?? (en ? "Omnara · Official store" : "Omnara · Tienda oficial");

//   return (
//     <Link
//       href={`/producto/${product.slug}`}
//       className="group flex flex-col gap-3 rounded-2xl border bg-card p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-foreground/5"
//     >
//       <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
//         {image ? (
//           <Image
//             src={image.url}
//             alt={pickLocale(product.name, locale)}
//             fill
//             sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
//             placeholder="blur"
//             blurDataURL={BLUR_DATA_URL}
//             className="object-cover transition-transform duration-300 group-hover:scale-105"
//           />
//         ) : null}
//         {pill ? (
//           <span className="pointer-events-none absolute top-2 left-2 rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-strong">
//             {pill}
//           </span>
//         ) : null}
//         <WishlistButton
//           productId={product.id}
//           locale={locale}
//           className="absolute right-2 top-2"
//         />
//         <CompareToggle
//           productId={product.id}
//           locale={locale}
//           className="absolute bottom-2 left-2"
//         />
//       </div>
//       <div className="space-y-1 px-1 pb-1">
//         <p className="text-xs text-muted-foreground">{conditionLabel}</p>
//         <p className="truncate leading-snug font-semibold">{pickLocale(product.name, locale)}</p>
//         <p className="truncate text-sm text-brand-strong">{seller}</p>
//         {product.rating ? (
//           <p className="flex items-center gap-1 text-xs text-muted-foreground">
//             <Star className="size-3 fill-current" />
//             {product.rating.avg.toFixed(1).replace(".", ",")} ({product.rating.count})
//           </p>
//         ) : null}
//         <p className="flex items-baseline gap-2 pt-1">
//           <span className="text-xl font-semibold">{price}</span>
//           {onOffer ? (
//             <span className="text-sm text-muted-foreground line-through">{comparePrice}</span>
//           ) : null}
//         </p>
//       </div>
//     </Link>
//   );
// }


"use client";

import Image from "next/image";
import { Star } from "lucide-react";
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
  /** "new" or "used". */
  item_condition?: string | null;
  /** Reference ("before") price, only when the product is on offer. */
  compare_at_price_mxn_cents?: number | null;
  rating?: { avg: number; count: number } | null;
};

export function ProductCard({
  product,
  locale,
  badge,
  eager = false,
}: {
  product: ProductCardData;
  locale: string;
  /** Small pill over the photo, e.g. "Más vendido". */
  badge?: string;
  /** Primera fila de una lista: su foto suele ser el elemento más grande de la pantalla. */
  eager?: boolean;
}) {
  const en = locale === "en";
  const image = [...product.product_images].sort((a, b) => a.position - b.position)[0];
  const price = useDisplayPrice(product.base_price_mxn_cents, locale);
  const comparePrice = useDisplayPrice(product.compare_at_price_mxn_cents ?? 0, locale);
  const onOffer =
    product.compare_at_price_mxn_cents != null &&
    product.compare_at_price_mxn_cents > product.base_price_mxn_cents;
  const used = product.item_condition === "used";
  const conditionLabel = used ? (en ? "Used" : "Segunda mano") : en ? "New" : "Nuevo";
  const pill = badge ?? (used ? conditionLabel : undefined);
  const seller =
    product.businesses?.name ?? (en ? "Omnara · Official store" : "Omnara · Tienda oficial");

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
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : "auto"}
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : null}
        {pill ? (
          <span
            className={`pointer-events-none absolute top-2 left-2 rounded-full px-2.5 py-1 text-xs font-medium ${
              badge ? "bg-info-soft text-link" : "bg-brand-soft text-brand-strong"
            }`}
          >
            {pill}
          </span>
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
        <p className="text-xs text-muted-foreground">{conditionLabel}</p>
        <p className="truncate leading-snug font-semibold">{pickLocale(product.name, locale)}</p>
        <p className="truncate text-sm text-link">{seller}</p>
        {product.rating ? (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="size-3 fill-current" />
            {product.rating.avg.toFixed(1).replace(".", ",")} ({product.rating.count})
          </p>
        ) : null}
        <p className="flex items-baseline gap-2 pt-1">
          <span className="text-xl font-semibold">{price}</span>
          {onOffer ? (
            <span className="text-sm text-muted-foreground line-through">{comparePrice}</span>
          ) : null}
        </p>
      </div>
    </Link>
  );
}