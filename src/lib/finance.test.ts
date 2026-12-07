import { describe, expect, it } from "vitest";
import { sortByPriority, totalCents } from "@/lib/finance";

describe("totalCents", () => {
  it("is 0 with no sales", () => {
    expect(totalCents([])).toBe(0);
    expect(totalCents([{ day: "2026-12-01", cents: 0 }])).toBe(0);
  });
  it("adds the days", () => {
    expect(totalCents([{ day: "a", cents: 1050 }, { day: "b", cents: 250 }])).toBe(1300);
  });
});

describe("sortByPriority", () => {
  it("puts high first and keeps the order within a priority", () => {
    const rows = [
      { id: 1, priority: "low" },
      { id: 2, priority: "medium" },
      { id: 3, priority: "high" },
      { id: 4, priority: "medium" },
    ];
    expect(sortByPriority(rows).map((r) => r.id)).toEqual([3, 2, 4, 1]);
  });
  it("treats unknown priorities as medium and does not mutate the input", () => {
    const rows = [{ priority: "x" }, { priority: "high" }];
    expect(sortByPriority(rows)[0].priority).toBe("high");
    expect(rows[0].priority).toBe("x");
  });
});
