import { describe, expect, it } from "vitest";
import { matchesSearch } from "./search-match";

const texts = ["Lámpara de mesa", "Table lamp", "Casa Luz"];

describe("matchesSearch", () => {
  it("ignora acentos y mayúsculas", () => {
    expect(matchesSearch("LAMPARA", texts)).toBe(true);
  });

  it("tolera un error de dedo", () => {
    expect(matchesSearch("lampra", texts)).toBe(true);
    expect(matchesSearch("lmapara", texts)).toBe(true);
    expect(matchesSearch("mesaa", texts)).toBe(true);
  });

  it("exige todas las palabras, en cualquier orden", () => {
    expect(matchesSearch("mesa lampara", texts)).toBe(true);
    expect(matchesSearch("lampara silla", texts)).toBe(false);
  });

  it("no adivina en palabras cortas ni sin parecido", () => {
    expect(matchesSearch("luj", texts)).toBe(false);
    expect(matchesSearch("teclado", texts)).toBe(false);
  });
});
