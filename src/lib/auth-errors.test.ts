import { describe, expect, it } from "vitest";
import { authErrorMessage, classifyAuthError } from "@/lib/auth-errors";

describe("classifyAuthError", () => {
  it("recognizes the email rate limit by code, status or text", () => {
    expect(classifyAuthError({ code: "over_email_send_rate_limit", message: "email rate limit exceeded" })).toBe("rate_limit");
    expect(classifyAuthError({ status: 429, message: "x" })).toBe("rate_limit");
    expect(classifyAuthError({ message: "email rate limit exceeded" })).toBe("rate_limit");
  });

  it("recognizes the common sign-in and sign-up failures", () => {
    expect(classifyAuthError({ code: "email_not_confirmed", message: "Email not confirmed" })).toBe("not_confirmed");
    expect(classifyAuthError({ message: "Invalid login credentials" })).toBe("invalid_credentials");
    expect(classifyAuthError({ code: "user_already_exists", message: "User already registered" })).toBe("already_registered");
    expect(classifyAuthError({ code: "weak_password", message: "Password should be at least 6 characters" })).toBe("weak_password");
    expect(classifyAuthError({ code: "email_address_invalid", message: "Email address is invalid" })).toBe("email_invalid");
    expect(classifyAuthError({ message: "Auth session missing!" })).toBe("session_missing");
  });

  it("falls back to unknown", () => {
    expect(classifyAuthError(null)).toBe("unknown");
    expect(classifyAuthError({ message: "boom" })).toBe("unknown");
  });
});

describe("authErrorMessage", () => {
  it("answers in the visitor's language", () => {
    const limit = { code: "over_email_send_rate_limit", message: "email rate limit exceeded" };
    expect(authErrorMessage(limit, "es")).toContain("demasiados correos");
    expect(authErrorMessage(limit, "en")).toContain("Too many emails");
    expect(authErrorMessage({ message: "Invalid login credentials" }, "es")).toBe("Correo o contraseña incorrectos.");
  });

  it("keeps an unknown error's own text, or a generic line when there is none", () => {
    expect(authErrorMessage({ message: "boom" }, "es")).toBe("boom");
    expect(authErrorMessage({}, "en")).toBe("Something went wrong. Try again.");
  });
});
