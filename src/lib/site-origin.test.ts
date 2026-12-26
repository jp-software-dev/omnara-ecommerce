import { describe, expect, it } from "vitest";
import { returnOrigin } from "./site-origin";

const env = { NEXT_PUBLIC_SITE_URL: "https://tienda.example/", VERCEL_URL: "vista-previa.vercel.app" };

describe("returnOrigin", () => {
  it.each([
    ["localhost:3000", "http://localhost:3000"],
    ["tienda.example", "https://tienda.example"],
    ["vista-previa.vercel.app", "https://vista-previa.vercel.app"],
  ])("respeta %s", (host, origin) => {
    expect(returnOrigin(host, env)).toBe(origin);
  });

  it.each([null, "otro.example", "localhost.otro.example", "tienda.example.otro.example"])(
    "usa la dirección pública para %s",
    (host) => {
      expect(returnOrigin(host, env)).toBe("https://tienda.example");
    }
  );
});
