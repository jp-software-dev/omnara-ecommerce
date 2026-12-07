import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// A broken brace in a message file breaks every text on the site (the logo would read
// "common.brand"), and a key missing in one language shows the raw key there.
const load = (locale: string) =>
  JSON.parse(readFileSync(join(__dirname, `${locale}.json`), "utf8")) as Record<string, unknown>;

const keysOf = (value: unknown, prefix = ""): string[] =>
  value && typeof value === "object"
    ? Object.entries(value as Record<string, unknown>).flatMap(([key, child]) => keysOf(child, `${prefix}${key}.`))
    : [prefix.slice(0, -1)];

describe("message files", () => {
  it("es.json and en.json parse", () => {
    expect(() => load("es")).not.toThrow();
    expect(() => load("en")).not.toThrow();
  });

  it("both languages have exactly the same keys", () => {
    const es = keysOf(load("es")).sort();
    const en = keysOf(load("en")).sort();
    expect(es.filter((key) => !en.includes(key))).toEqual([]);
    expect(en.filter((key) => !es.includes(key))).toEqual([]);
  });

  it("no message is empty and the brand is set", () => {
    for (const locale of ["es", "en"]) {
      const messages = load(locale);
      const values = keysOf(messages).map((path) =>
        path.split(".").reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], messages)
      );
      expect(values.every((value) => typeof value === "string" && value.trim().length > 0)).toBe(true);
      expect((messages.common as Record<string, string>).brand).toBe("Omnara");
    }
  });
});
