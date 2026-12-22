import { describe, expect, it } from "vitest";
import { matchesCatalogFilter, parseCatalogFilter } from "./catalog-filter";

const base = { base_price_mxn_cents: 100 };

describe("catalog filters", () => {
  it("accepts only known filters", () => {
    expect(parseCatalogFilter("usado")).toBe("usado");
    expect(parseCatalogFilter("otro")).toBeNull();
    expect(parseCatalogFilter(["usado"])).toBeNull();
  });

  it("treats a higher reference price as an offer", () => {
    expect(matchesCatalogFilter({ ...base, compare_at_price_mxn_cents: 150 }, "ofertas")).toBe(true);
    expect(matchesCatalogFilter({ ...base, compare_at_price_mxn_cents: 100 }, "ofertas")).toBe(false);
    expect(matchesCatalogFilter(base, "ofertas")).toBe(false);
  });

  it("filters second-hand products", () => {
    expect(matchesCatalogFilter({ ...base, item_condition: "used" }, "usado")).toBe(true);
    expect(matchesCatalogFilter({ ...base, item_condition: "new" }, "usado")).toBe(false);
  });

  it("counts Omnara's own products and official stores", () => {
    expect(matchesCatalogFilter(base, "oficial")).toBe(true);
    expect(matchesCatalogFilter({ ...base, businesses: { is_official: true } }, "oficial")).toBe(true);
    expect(matchesCatalogFilter({ ...base, businesses: { is_official: false } }, "oficial")).toBe(false);
  });

  it("keeps everything without a filter", () => {
    expect(matchesCatalogFilter(base, null)).toBe(true);
  });
});
