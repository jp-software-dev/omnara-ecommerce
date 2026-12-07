import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

// The fields that ask for numbers must not take letters. Uses the test accounts from
// `.env.test-accounts` (see auth.spec.ts), only on a local server, and never saves anything.

function readAccounts(): Record<string, string> {
  const values: Record<string, string> = {};
  try {
    for (const line of readFileSync(".env.test-accounts", "utf8").split(/\r?\n/)) {
      const match = /^([A-Z_]+)=(.*)$/.exec(line.trim());
      if (match) values[match[1]] = match[2];
    }
  } catch {
    // no file
  }
  return values;
}

const accounts = readAccounts();
const isLocal = !process.env.E2E_BASE_URL || /localhost|127\.0\.0\.1/.test(process.env.E2E_BASE_URL);

async function signIn(page: Page, key: "CUSTOMER" | "VENDOR") {
  await page.goto("/es/login");
  await page.getByLabel("Correo electrónico").fill(accounts[`${key}_EMAIL`]);
  await page.locator("#password").fill(accounts[`${key}_PASSWORD`]);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await page.waitForURL((url) => !url.pathname.endsWith("/login"), { timeout: 20_000 });
}

test.describe("numeric fields reject letters", () => {
  test.skip(!isLocal || !accounts.CUSTOMER_EMAIL || !accounts.VENDOR_EMAIL, "needs a local server and the test accounts");

  test("the address form takes only digits in the postal code and the phone", async ({ page }) => {
    await signIn(page, "CUSTOMER");
    await page.goto("/es/cuenta/direcciones");
    await page.getByRole("button", { name: "Agregar dirección" }).click();
    const postal = page.getByLabel("Código postal");
    const phone = page.getByLabel(/Teléfono/);
    await postal.pressSequentially("06a0b0x0c1ñ2");
    await expect(postal).toHaveValue("06000");
    await phone.pressSequentially("tel:722-abc 123 4567");
    await expect(phone).toHaveValue("722- 123 4567");
  });

  test("the product form takes only a money amount in the price", async ({ page }) => {
    await signIn(page, "VENDOR");
    await page.goto("/es/admin/productos/nuevo");
    const price = page.locator("#price");
    await price.pressSequentially("1e2a,5-9.999");
    await expect(price).toHaveValue("12.59");
  });
});
