import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// A seller reaches the screens to edit their business, products and inventory. Read-only: it opens
// the pages and never saves. Uses the seller test account from `.env.test-accounts`, local server only.

const accounts: Record<string, string> = {};
try {
  for (const line of readFileSync(".env.test-accounts", "utf8").split(/\r?\n/)) {
    const match = /^([A-Z_]+)=(.*)$/.exec(line.trim());
    if (match) accounts[match[1]] = match[2];
  }
} catch {
  // no file
}
const isLocal = !process.env.E2E_BASE_URL || /localhost|127\.0\.0\.1/.test(process.env.E2E_BASE_URL);

test.describe("seller access to their own business", () => {
  test.skip(!isLocal || !accounts.VENDOR_EMAIL || !accounts.VENDOR_PASSWORD, "needs a local server and the seller test account");

  test("can open and use the business, product and inventory screens", async ({ page }) => {
    await page.goto("/es/login");
    await page.getByLabel("Correo electrónico").fill(accounts.VENDOR_EMAIL);
    await page.locator("#password").fill(accounts.VENDOR_PASSWORD);
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await page.waitForURL((url) => !url.pathname.endsWith("/login"), { timeout: 20_000 });

    // my business: name, tagline, website link, location, policies
    await page.goto("/es/admin/mi-negocio");
    await expect(page.locator("#my-business-tagline")).toBeVisible();
    await expect(page.locator("#my-business-website")).toBeVisible();
    await expect(page.locator("#my-business-website")).toHaveAttribute("inputmode", "url");
    await expect(page.getByRole("button", { name: /guardar/i }).first()).toBeVisible();

    // products and the new-product form
    await page.goto("/es/admin/productos");
    await expect(page).toHaveURL(/\/admin\/productos/);
    await page.goto("/es/admin/productos/nuevo");
    await expect(page.locator("#price")).toBeVisible();

    // inventory
    await page.goto("/es/admin/inventario");
    await expect(page).toHaveURL(/\/admin\/inventario/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
