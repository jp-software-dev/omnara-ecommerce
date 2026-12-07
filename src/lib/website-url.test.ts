import { describe, expect, it } from "vitest";
import { normalizeWebsite, websiteLabel } from "@/lib/website-url";

describe("normalizeWebsite", () => {
  it("adds https:// when it is missing and keeps http and https", () => {
    expect(normalizeWebsite("mitienda.com")).toBe("https://mitienda.com/");
    expect(normalizeWebsite("https://www.mitienda.com/tienda?x=1")).toBe("https://www.mitienda.com/tienda?x=1");
    expect(normalizeWebsite("http://mitienda.mx")).toBe("http://mitienda.mx/");
  });

  it("refuses addresses that are not web pages", () => {
    expect(normalizeWebsite("javascript:alert(1)")).toBeNull();
    expect(normalizeWebsite("data:text/html,<script>1</script>")).toBeNull();
    expect(normalizeWebsite("file:///etc/passwd")).toBeNull();
    expect(normalizeWebsite("ftp://mitienda.com")).toBeNull();
  });

  it("refuses empty, spaced, host-less, credentialed or too long input", () => {
    expect(normalizeWebsite("")).toBeNull();
    expect(normalizeWebsite("mi tienda.com")).toBeNull();
    expect(normalizeWebsite("localhost")).toBeNull();
    expect(normalizeWebsite("https://user:pass@mitienda.com")).toBeNull();
    expect(normalizeWebsite(`https://mitienda.com/${"a".repeat(300)}`)).toBeNull();
  });
});

describe("websiteLabel", () => {
  it("shows the host without www", () => {
    expect(websiteLabel("https://www.mitienda.com/algo")).toBe("mitienda.com");
  });
});
