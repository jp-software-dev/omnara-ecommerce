export const CATALOG_FILTERS = ["ofertas", "usado", "oficial"] as const;
export type CatalogFilter = (typeof CATALOG_FILTERS)[number];

export function parseCatalogFilter(value: unknown): CatalogFilter | null {
  return CATALOG_FILTERS.find((filter) => filter === value) ?? null;
}

type Filterable = {
  base_price_mxn_cents: number;
  compare_at_price_mxn_cents?: number | null;
  item_condition?: string | null;
  businesses?: { is_official?: boolean | null } | null;
};

export function matchesCatalogFilter(product: Filterable, filter: CatalogFilter | null): boolean {
  if (filter === "ofertas") return (product.compare_at_price_mxn_cents ?? 0) > product.base_price_mxn_cents;
  if (filter === "usado") return product.item_condition === "used";
  // Products without a business are sold by Omnara itself.
  if (filter === "oficial") return !product.businesses || product.businesses.is_official === true;
  return true;
}
