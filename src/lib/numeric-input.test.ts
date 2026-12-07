import { describe, expect, it } from "vitest";
import { isValidPhone, onlyDecimal, onlyDigits, onlyPhone } from "@/lib/numeric-input";

describe("onlyDigits", () => {
  it("drops letters and symbols", () => {
    expect(onlyDigits("12ab3-4")).toBe("1234");
    expect(onlyDigits("e+10")).toBe("10");
  });
  it("cuts to the maximum length", () => {
    expect(onlyDigits("0600012345", 5)).toBe("06000");
  });
});

describe("onlyDecimal", () => {
  it("keeps digits and one point, with at most two decimals", () => {
    expect(onlyDecimal("12.345")).toBe("12.34");
    expect(onlyDecimal("1.2.3")).toBe("1.23");
    expect(onlyDecimal("abc9.5x")).toBe("9.5");
  });
  it("treats a comma as the point and refuses exponents and signs", () => {
    expect(onlyDecimal("12,5")).toBe("12.5");
    expect(onlyDecimal("1e3")).toBe("13");
    expect(onlyDecimal("-5")).toBe("5");
  });
  it("can allow no decimals", () => {
    expect(onlyDecimal("12.5", 0)).toBe("12");
  });
});

describe("onlyPhone", () => {
  it("keeps digits, spaces, parentheses, dashes and a leading plus", () => {
    expect(onlyPhone("+52 (722) 123-4567 ext")).toBe("+52 (722) 123-4567 ");
    expect(onlyPhone("7221abc234567")).toBe("7221234567");
    expect(onlyPhone("52+72")).toBe("5272");
  });
});

describe("isValidPhone", () => {
  it("accepts ordinary numbers", () => {
    expect(isValidPhone("7221234567")).toBe(true);
    expect(isValidPhone("+52 722 123 4567")).toBe(true);
    expect(isValidPhone("(722) 123-4567")).toBe(true);
  });
  it("rejects letters and numbers of the wrong size", () => {
    expect(isValidPhone("722123456a")).toBe(false);
    expect(isValidPhone("call me")).toBe(false);
    expect(isValidPhone("123")).toBe(false);
    expect(isValidPhone("1".repeat(16))).toBe(false);
  });
});
