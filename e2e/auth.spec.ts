import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

// Sign-in and role checks with the three TEST accounts (customer, seller, admin).
// The credentials are read from `.env.test-accounts` (ignored by Git) or from the environment, and
// are never printed. These tests only run against a local server and skip themselves when the
// accounts are not available. They never create or change data: they log in, look, and log out.

function readAccounts(): Record<string, string> {
  const values: Record<string, string> = {};
  try {
    for (const line of readFileSync(".env.test-accounts", "utf8").split(/\r?\n/)) {
      const match = /^([A-Z_]+)=(.*)$/.exec(line.trim());
      if (match) values[match[1]] = match[2];
    }
  } catch {
    // no file: fall back to the environment
  }
  for (const key of ["CUSTOMER", "VENDOR", "ADMIN"]) {
    for (const suffix of ["EMAIL", "PASSWORD"]) {
      const name = `${key}_${suffix}`;
      if (process.env[name]) values[name] = process.env[name]!;
    }
  }
  return values;
}

const accounts = readAccounts();
const isLocal = !process.env.E2E_BASE_URL || /localhost|127\.0\.0\.1/.test(process.env.E2E_BASE_URL);

const roles = [
  { role: "customer", key: "CUSTOMER" },
  { role: "vendor", key: "VENDOR" },
  { role: "admin", key: "ADMIN" },
] as const;

async function signIn(page: Page, key: string) {
  await page.goto("/es/login");
  await page.getByLabel("Correo electrónico").fill(accounts[`${key}_EMAIL`]);
  await page.locator("#password").fill(accounts[`${key}_PASSWORD`]);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await page.waitForURL((url) => !url.pathname.endsWith("/login"), { timeout: 20_000 });
}

async function signOut(page: Page) {
  await page.getByRole("button", { name: /cuenta/i }).first().click();
  await page.getByRole("menuitem", { name: "Cerrar sesión" }).click();
  // Ya estamos en /es: lo que indica que terminó es que desaparece la cookie de sesión.
  await expect
    .poll(async () => (await page.context().cookies()).some((cookie) => cookie.name.includes("-auth-token")))
    .toBe(false);
}

for (const { role, key } of roles) {
  test.describe(`role: ${role}`, () => {
    test.skip(!isLocal || !accounts[`${key}_EMAIL`] || !accounts[`${key}_PASSWORD`], "needs a local server and the test accounts");

    test("signs in, sees the right areas and signs out", async ({ page }) => {
      await signIn(page, key);
      await expect(page.getByRole("banner")).toBeVisible();

      // every signed-in user reaches their own account
      await page.goto("/es/cuenta");
      await expect(page).toHaveURL(/\/es\/cuenta/);

      // the admin area is for sellers and admins only
      await page.goto("/es/admin");
      if (role === "customer") {
        await expect(page).not.toHaveURL(/\/admin/);
      } else {
        await expect(page).toHaveURL(/\/es\/admin/);
      }

      // the platform section is for admins only
      await page.goto("/es/admin/usuarios");
      if (role === "admin") {
        await expect(page).toHaveURL(/\/es\/admin\/usuarios/);
      } else {
        await expect(page).not.toHaveURL(/\/admin\/usuarios/);
      }

      // a seller's own panel exists for the seller
      await page.goto("/es/admin/mi-negocio");
      if (role === "vendor") {
        await expect(page).toHaveURL(/mi-negocio/);
      }

      await page.goto("/es");
      await signOut(page);

      // after signing out the private areas ask for the login again
      await page.goto("/es/cuenta");
      await expect(page).toHaveURL(/\/login/);
    });
  });
}

test("a wrong password shows an error and stays on the login page", async ({ page }) => {
  test.skip(!isLocal, "only against a local server");
  await page.goto("/es/login");
  await page.getByLabel("Correo electrónico").fill("nadie.existe@example.com");
  await page.locator("#password").fill("not-the-password-123");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByText(/incorrect|inválid|credenciales/i).first()).toBeVisible();
});
