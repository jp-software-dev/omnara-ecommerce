import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { clientId } = await import("./client-id");

const from = (value: string | null) => clientId({ get: () => value });

describe("clientId", () => {
  it("usa solo la primera dirección", () => {
    expect(from("203.0.113.7, 10.0.0.1")).toBe(from("203.0.113.7"));
  });

  it("distingue visitantes y no expone la IP", () => {
    expect(from("203.0.113.7")).not.toBe(from("203.0.113.8"));
    expect(from("203.0.113.7")).not.toContain("203.0.113");
  });

  it("funciona sin la cabecera", () => {
    expect(from(null)).toMatch(/^[0-9a-f]{64}$/);
  });
});
