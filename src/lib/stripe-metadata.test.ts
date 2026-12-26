import { describe, expect, it } from "vitest";
import { parseSessionMetadata, parseShipTo } from "./stripe-metadata";

const variant = "3f2b8c1e-9d4a-4e6b-8a11-2c5d7e9f0a1b";

describe("parseSessionMetadata", () => {
  it("lee un carrito válido", () => {
    const data = parseSessionMetadata({ shipping_cents: "9900", cart_items: `[{"v":"${variant}","q":2,"p":500}]` });
    expect(data?.shipping_cents).toBe(9900);
    expect(data?.cart_items).toEqual([{ v: variant, q: 2, p: 500 }]);
  });

  it("acepta solo el identificador de la cotización", () => {
    expect(parseSessionMetadata({ checkout_id: variant })?.checkout_id).toBe(variant);
  });

  it.each([undefined, "no es json", "[]", `[{"v":"${variant}","q":0,"p":1}]`])("rechaza %s", (cart) => {
    expect(parseSessionMetadata({ cart_items: cart })).toBeNull();
  });
});

describe("parseShipTo", () => {
  it("convierte las claves cortas", () => {
    expect(parseShipTo('{"n":"Ana","l1":"Calle 1","c":"Puebla"}')?.address.city).toBe("Puebla");
  });

  it("ignora lo que no entiende", () => {
    expect(parseShipTo("{")).toBeNull();
    expect(parseShipTo('{"c":"Puebla"}')).toBeNull();
  });
});
