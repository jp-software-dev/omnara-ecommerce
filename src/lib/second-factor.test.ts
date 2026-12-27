import { describe, expect, it } from "vitest";
import { needsSecondFactor } from "./second-factor";

describe("needsSecondFactor", () => {
  it("pide el código si hay factor y la sesión no lo usó", () => {
    expect(needsSecondFactor({ currentLevel: "aal1", nextLevel: "aal2" })).toBe(true);
  });

  it("no lo pide sin factor, ya verificado o sin datos", () => {
    expect(needsSecondFactor({ currentLevel: "aal1", nextLevel: "aal1" })).toBe(false);
    expect(needsSecondFactor({ currentLevel: "aal2", nextLevel: "aal2" })).toBe(false);
    expect(needsSecondFactor(null)).toBe(false);
  });
});
