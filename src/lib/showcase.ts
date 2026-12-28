import type { ShowcaseLook, ShowcasePiece } from "@/components/shop/showcase-3d";
import type { ProductCardData } from "@/components/shop/product-card";
import { pickLocale } from "@/lib/format";

/** Deja de cada producto solo lo que la pasarela muestra; los que no tienen foto quedan fuera. */
export function toShowcasePieces(products: ProductCardData[], locale: string): ShowcasePiece[] {
  return products.flatMap((product) => {
    const image = [...product.product_images].sort((a, b) => a.position - b.position)[0];
    if (!image) return [];
    return [
      {
        id: product.id,
        name: pickLocale(product.name, locale),
        href: `/producto/${product.slug}`,
        image: image.url,
        seller: product.businesses?.name ?? "Omnara",
        priceMxnCents: product.base_price_mxn_cents,
      },
    ];
  });
}

/** Un look por producto: el del frente y los dos que le siguen. Con menos de tres no hay anillo. */
export function productLooks(pieces: ShowcasePiece[], cta: string): ShowcaseLook[] {
  if (pieces.length < 3) return [];
  return pieces.slice(0, 6).map((piece, i) => ({
    id: piece.id,
    name: piece.name,
    image: piece.image as string,
    pieces: [0, 1, 2].map((offset) => pieces[(i + offset) % pieces.length]),
    href: piece.href,
    cta,
  }));
}
