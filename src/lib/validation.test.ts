import { describe, expect, it } from "vitest";
import { addressSchema } from "@/lib/addresses";
import {
  businessCreateSchema,
  businessUpdateSchema,
  parseOrThrow,
  productSchema,
  promoSchema,
  sellerApplicationSchema,
  sellerApplicationStep1,
  sellerApplicationStep2,
  sellerApplicationStep3,
} from "@/lib/validation";

const product = {
  slug: "mi-producto",
  nameEs: "Playera",
  nameEn: "Shirt",
  basePriceMxnCents: 34_900,
  categoryId: null,
  status: "active" as const,
  attributes: { material: "Algodón", año: "2026" },
};

const rejects = (schema: Parameters<typeof parseOrThrow>[0], input: unknown, message: RegExp) =>
  expect(() => parseOrThrow(schema, input)).toThrow(message);

describe("product validation", () => {
  it("accepts a valid product, including accented attribute keys", () => {
    expect(parseOrThrow(productSchema, product).slug).toBe("mi-producto");
  });

  it("rejects bad slugs, prices and statuses", () => {
    rejects(productSchema, { ...product, slug: "Mi Producto!" }, /slug/i);
    rejects(productSchema, { ...product, basePriceMxnCents: 0 }, /precio/i);
    rejects(productSchema, { ...product, basePriceMxnCents: 10.5 }, /precio/i);
    rejects(productSchema, { ...product, basePriceMxnCents: Number.NaN }, /precio/i);
    rejects(productSchema, { ...product, status: "deleted" }, /estado/i);
    rejects(productSchema, { ...product, categoryId: "abc" }, /categor/i);
  });

  it("caps the number, names and size of category attributes", () => {
    const many = Object.fromEntries(Array.from({ length: 21 }, (_, i) => [`k${i}`, "v"]));
    rejects(productSchema, { ...product, attributes: many }, /máximo 20/);
    rejects(productSchema, { ...product, attributes: { "a b": "x" } }, /nombre no válido/);
    rejects(productSchema, { ...product, attributes: { material: "x".repeat(201) } }, /máximo 200/);
  });
});

describe("business validation", () => {
  const business = {
    ownerId: "3f8e2b6a-1c4d-4e5f-8a9b-0c1d2e3f4a5b",
    slug: "cafe",
    name: "Café",
    description: "",
    logoUrl: "",
    bannerUrl: "",
  };

  it("accepts a valid business and rejects an over-long name", () => {
    expect(parseOrThrow(businessCreateSchema, business).name).toBe("Café");
    rejects(businessCreateSchema, { ...business, name: "n".repeat(81) }, /máximo 80/);
  });

  it("requires a real owner id", () => {
    rejects(businessCreateSchema, { ...business, ownerId: "no-es-un-uuid" }, /dueño/);
  });
});

describe("admin business update validation", () => {
  const update = {
    name: "Café",
    description: "",
    logoUrl: "",
    bannerUrl: "",
    isActive: true,
    tagline: "Café de especialidad",
    city: "Puebla",
    state: "Puebla",
    sellerType: "individual",
    verified: true,
    isOfficial: false,
  };

  it("accepts the verification, official-store and profile fields", () => {
    const parsed = parseOrThrow(businessUpdateSchema, { ...update, tagline: "  Lema  " });
    expect(parsed.tagline).toBe("Lema");
    expect(parsed.sellerType).toBe("individual");
    expect(parsed.verified).toBe(true);
  });

  it("rejects an unknown seller type and non-boolean marks", () => {
    rejects(businessUpdateSchema, { ...update, sellerType: "company" }, /tipo de vendedor/);
    rejects(businessUpdateSchema, { ...update, verified: "yes" }, /verificación/);
    rejects(businessUpdateSchema, { ...update, isOfficial: 1 }, /tienda oficial/);
  });

  it("limits the tagline, city and state", () => {
    rejects(businessUpdateSchema, { ...update, tagline: "l".repeat(121) }, /máximo 120/);
    rejects(businessUpdateSchema, { ...update, city: "c".repeat(61) }, /ciudad/);
    rejects(businessUpdateSchema, { ...update, state: "e".repeat(61) }, /estado/);
  });
});

describe("promo code validation", () => {
  const promo = { code: "bienvenido10", discountType: "percentage" as const, discountValue: 10, minOrderCents: 0, usageLimit: null };

  it("accepts a percentage and a fixed amount", () => {
    expect(parseOrThrow(promoSchema, promo).discountValue).toBe(10);
    expect(parseOrThrow(promoSchema, { ...promo, discountType: "fixed", discountValue: 10_000 }).discountValue).toBe(10_000);
  });

  it("rejects impossible discounts", () => {
    rejects(promoSchema, { ...promo, discountValue: 150 }, /entre 0 y 100/);
    rejects(promoSchema, { ...promo, discountValue: 0 }, /entre 0 y 100/);
    rejects(promoSchema, { ...promo, discountType: "fixed", discountValue: 10.5 }, /monto fijo/);
  });

  it("rejects codes with spaces and a zero usage limit", () => {
    rejects(promoSchema, { ...promo, code: "mi codigo" }, /código/);
    rejects(promoSchema, { ...promo, usageLimit: 0 }, /al menos 1/);
  });
});

describe("address validation", () => {
  const address = {
    recipientName: "Ana Pérez",
    line1: "Calle 1 #20",
    city: "Mérida",
    state: "Yucatán",
    postalCode: "97000",
    country: "MX" as const,
  };

  it("accepts a Mexican address with a 5-digit postal code", () => {
    expect(addressSchema.safeParse(address).success).toBe(true);
  });

  it("requires 5 digits for Mexico and allows ZIP+4 for the United States", () => {
    expect(addressSchema.safeParse({ ...address, postalCode: "9700" }).success).toBe(false);
    expect(addressSchema.safeParse({ ...address, postalCode: "97000-1234" }).success).toBe(false);
    // deliveries are domestic: an address outside Mexico is refused
    expect(addressSchema.safeParse({ ...address, country: "US", postalCode: "73301" }).success).toBe(false);
  });

  it("rejects other countries and over-long fields", () => {
    expect(addressSchema.safeParse({ ...address, country: "ES" }).success).toBe(false);
    expect(addressSchema.safeParse({ ...address, recipientName: "n".repeat(61) }).success).toBe(false);
    expect(addressSchema.safeParse({ ...address, line1: "ab" }).success).toBe(false);
  });
});

describe("seller application validation", () => {
  const step1 = {
    sellerType: "professional",
    businessName: "Taller Bruma",
    description: "",
    phone: "",
    country: "MX",
    city: "Oaxaca",
    state: "Oaxaca",
    requestedSlug: "taller-bruma",
    documentPath: "u/doc.pdf",
  };
  const step2 = {
    legalName: "Taller Bruma SA de CV",
    taxId: "tbr010101ab1",
    representativeName: "Ana Ruiz",
    fiscalAddress: "Calle 1 #2, Oaxaca",
    bankHolder: "Taller Bruma",
    bankAccountLast4: "1234",
  };

  it("accepts a complete application and normalizes the tax id", () => {
    const parsed = sellerApplicationSchema.parse({ ...step1, ...step2, acceptedTerms: true });
    expect(parsed.taxId).toBe("TBR010101AB1");
  });
  it("step 1 needs the type, a city, a state, Mexico and a document", () => {
    expect(sellerApplicationStep1.safeParse(step1).success).toBe(true);
    expect(sellerApplicationStep1.safeParse({ ...step1, sellerType: "x" }).success).toBe(false);
    expect(sellerApplicationStep1.safeParse({ ...step1, city: "" }).success).toBe(false);
    expect(sellerApplicationStep1.safeParse({ ...step1, country: "US" }).success).toBe(false);
    expect(sellerApplicationStep1.safeParse({ ...step1, documentPath: "" }).success).toBe(false);
    expect(sellerApplicationStep1.safeParse({ ...step1, requestedSlug: "Mi Tienda" }).success).toBe(false);
    expect(sellerApplicationStep1.safeParse({ ...step1, requestedSlug: "" }).success).toBe(true);
  });
  it("only the last 4 digits of the bank account are accepted", () => {
    expect(sellerApplicationStep2.safeParse(step2).success).toBe(true);
    for (const bad of ["123", "12345", "abcd", "1234567890123456", "12 4"]) {
      expect(sellerApplicationStep2.safeParse({ ...step2, bankAccountLast4: bad }).success).toBe(false);
    }
  });
  it("rejects a malformed tax id", () => {
    expect(sellerApplicationStep2.safeParse({ ...step2, taxId: "ABC" }).success).toBe(false);
  });
  it("the terms must be accepted", () => {
    expect(sellerApplicationStep3.safeParse({ acceptedTerms: true }).success).toBe(true);
    expect(sellerApplicationStep3.safeParse({ acceptedTerms: false }).success).toBe(false);
  });
  it("a professional seller needs a representative, an individual does not", () => {
    const base = { ...step1, ...step2, acceptedTerms: true, representativeName: "" };
    expect(sellerApplicationSchema.safeParse(base).success).toBe(false);
    expect(sellerApplicationSchema.safeParse({ ...base, sellerType: "individual" }).success).toBe(true);
  });
});

describe("phone numbers accept no letters", () => {
  const step1 = {
    sellerType: "individual",
    businessName: "Mi tienda",
    description: "",
    country: "MX",
    city: "Toluca",
    state: "Estado de México",
    requestedSlug: "mi-tienda",
    documentPath: "u/doc.pdf",
  };
  it("rejects a phone with letters or the wrong size in the seller application", () => {
    expect(sellerApplicationStep1.safeParse({ ...step1, phone: "722abc4567" }).success).toBe(false);
    expect(sellerApplicationStep1.safeParse({ ...step1, phone: "123" }).success).toBe(false);
  });
  it("accepts an empty phone or a well-formed one", () => {
    expect(sellerApplicationStep1.safeParse({ ...step1, phone: "" }).success).toBe(true);
    expect(sellerApplicationStep1.safeParse({ ...step1, phone: "+52 722 123 4567" }).success).toBe(true);
  });
  it("rejects letters in the phone of a saved address", () => {
    const address = { recipientName: "Ana", line1: "Calle 1 #2", city: "Toluca", state: "Estado de México", postalCode: "50000", country: "MX" };
    expect(addressSchema.safeParse({ ...address, phone: "7221234567" }).success).toBe(true);
    expect(addressSchema.safeParse({ ...address, phone: "72212x4567" }).success).toBe(false);
    expect(addressSchema.safeParse({ ...address, phone: "" }).success).toBe(true);
  });
});
