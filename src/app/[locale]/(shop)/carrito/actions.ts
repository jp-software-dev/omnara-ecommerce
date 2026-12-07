"use server";

import { getVariantsForCheckout } from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/server";
import { pickLocale } from "@/lib/format";
import type { CurrentVariant } from "@/lib/cart-prices";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The current price, stock and availability of the variants in the cart (public data). */
export async function getCurrentVariants(variantIds: string[]): Promise<CurrentVariant[]> {
  const ids = [...new Set(variantIds)].filter((id) => UUID.test(id)).slice(0, 30);
  if (ids.length === 0) return [];
  const rows = await getVariantsForCheckout(ids);
  return rows.map((row) => {
    const product = Array.isArray(row.products) ? row.products[0] : row.products;
    return {
      variantId: row.id,
      priceMxnCents: row.price_override_mxn_cents ?? product?.base_price_mxn_cents ?? 0,
      stockQuantity: row.stock_quantity,
      available: product?.status === "active",
    };
  });
}

export type SavedCartItem = {
  variantId: string;
  productSlug: string;
  name: string;
  image: string | null;
  size: string | null;
  color: string | null;
  unitPriceMxnCents: number;
  vendorId: string | null;
  stockQuantity: number;
  sellerName: string;
  sellerSlug: string | null;
  sellerLabel: string;
  condition: string;
};

/**
 * Everything the cart needs to show a line, for variants that were saved from another device (public
 * catalog data; unavailable variants are left out).
 */
export async function getCartItemsByVariant(variantIds: string[], locale: string): Promise<SavedCartItem[]> {
  const ids = [...new Set(variantIds)].filter((id) => UUID.test(id)).slice(0, 50);
  if (ids.length === 0) return [];
  const es = locale !== "en";
  const supabase = await createClient();
  const { data: variants } = await supabase
    .from("product_variants")
    .select(
      "id, size, color, stock_quantity, price_override_mxn_cents, products(slug, name, base_price_mxn_cents, status, item_condition, vendor_id, product_images(url, position))"
    )
    .in("id", ids);

  const rows = (variants ?? []).flatMap((variant) => {
    const product = Array.isArray(variant.products) ? variant.products[0] : variant.products;
    return product && product.status === "active" && variant.stock_quantity > 0 ? [{ variant, product }] : [];
  });
  const owners = [...new Set(rows.map((r) => r.product.vendor_id).filter((id): id is string => Boolean(id)))];
  const { data: businesses } = owners.length
    ? await supabase.from("businesses").select("owner_id, name, slug, seller_type, verified_at").in("owner_id", owners)
    : { data: [] };
  const byOwner = new Map((businesses ?? []).map((b) => [b.owner_id, b]));

  return rows.map(({ variant, product }) => {
    const business = product.vendor_id ? byOwner.get(product.vendor_id) : undefined;
    const individual = business?.seller_type === "individual";
    const typeLabel = business
      ? individual ? (es ? "Particular" : "Individual") : es ? "Profesional" : "Professional"
      : es ? "Tienda oficial" : "Official store";
    const verifiedLabel = business
      ? business.verified_at
        ? individual ? (es ? "Identidad verificada" : "Identity verified") : es ? "Datos verificados" : "Verified data"
        : null
      : es ? "Empresa operadora" : "Operating company";
    const image = [...(product.product_images ?? [])].sort((a, b) => a.position - b.position)[0]?.url ?? null;
    return {
      variantId: variant.id,
      productSlug: product.slug,
      name: pickLocale(product.name, locale),
      image,
      size: variant.size,
      color: variant.color,
      unitPriceMxnCents: variant.price_override_mxn_cents ?? product.base_price_mxn_cents,
      vendorId: product.vendor_id,
      stockQuantity: variant.stock_quantity,
      sellerName: business?.name ?? (es ? "Omnara · Tienda oficial" : "Omnara · Official store"),
      sellerSlug: business?.slug ?? null,
      sellerLabel: [typeLabel, verifiedLabel].filter(Boolean).join(" · "),
      condition: product.item_condition,
    };
  });
}
