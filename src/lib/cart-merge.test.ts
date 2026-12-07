import { describe, expect, it } from "vitest";
import { mergeCartLines } from "@/lib/cart-merge";

const line = (variantId: string, quantity: number, stockQuantity = 10) => ({ variantId, quantity, stockQuantity });

describe("mergeCartLines", () => {
  it("adds the quantities of the same variant", () => {
    expect(mergeCartLines([line("a", 2)], [line("a", 3)])).toEqual([line("a", 5)]);
  });
  it("keeps the lines of both carts, base first", () => {
    expect(mergeCartLines([line("a", 1)], [line("b", 1)]).map((l) => l.variantId)).toEqual(["a", "b"]);
  });
  it("never goes above the stock", () => {
    expect(mergeCartLines([line("a", 4, 5)], [line("a", 4, 5)])).toEqual([line("a", 5, 5)]);
  });
  it("uses the largest stock known for a variant", () => {
    expect(mergeCartLines([line("a", 3, 3)], [line("a", 3, 8)])).toEqual([line("a", 6, 8)]);
  });
  it("drops lines without stock or quantity and does not mutate the inputs", () => {
    const base = [line("a", 1, 0), line("b", 0)];
    const merged = mergeCartLines(base, [line("c", 2)]);
    expect(merged).toEqual([line("c", 2)]);
    expect(base[0]).toEqual(line("a", 1, 0));
  });
  it("an empty guest cart leaves the saved cart as it was", () => {
    expect(mergeCartLines([line("a", 2)], [])).toEqual([line("a", 2)]);
  });
});
