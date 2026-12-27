import { describe, expect, it } from "vitest";
import { jsonLd, pageMetadata } from "./seo";

describe("seo", () => {
  it("declara la URL canónica y las de cada idioma", () => {
    const { alternates } = pageMetadata("en", "/producto/x", "X");
    expect(alternates?.canonical).toMatch(/\/en\/producto\/x$/);
    expect(Object.keys(alternates?.languages ?? {})).toEqual(["es", "en", "x-default"]);
  });

  it("no deja que un texto cierre la etiqueta script", () => {
    const out = jsonLd({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out).name).toContain("</script>");
  });
});
