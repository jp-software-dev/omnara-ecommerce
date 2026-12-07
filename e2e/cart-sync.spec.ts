import { readFileSync } from "node:fs";
import { expect, test, type Browser } from "@playwright/test";

// A cart added in one browser shows up in another one signed in with the same account.
// It uses the customer test account from .env.test-accounts (a local file that git ignores; the
// password is never printed) and leaves the account's cart empty. Skipped without that file.
function customer() {
  try {
    const text = readFileSync(".env.test-accounts", "utf8");
    const get = (key: string) => new RegExp(`^${key}=(.+)$`, "m").exec(text)?.[1]?.trim();
    const email = get("CUSTOMER_EMAIL");
    const password = get("CUSTOMER_PASSWORD");
    return email && password ? { email, password } : null;
  } catch {
    return null;
  }
}

const account = customer();
const SLUG = "playera-basica-algodon";

async function signedInPage(browser: Browser) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto("/es/login");
  await page.getByLabel(/correo/i).fill(account!.email);
  await page.locator("#password").fill(account!.password);
  await page.getByRole("button", { name: /iniciar sesión|entrar|ingresar/i }).click();
  await page.waitForURL((url) => !url.pathname.endsWith("/login"));
  return { context, page };
}

test("the signed-in cart follows the account to another browser", async ({ browser }) => {
  test.skip(!account, "no test accounts file");
  test.setTimeout(120_000);

  const a = await signedInPage(browser);
  await a.page.goto(`/es/producto/${SLUG}`);
  const options = a.page.locator("button[aria-pressed]");
  if (await options.count()) await options.first().click();
  const saved = a.page.waitForResponse(
    (r) => r.url().includes("save_my_cart") && (r.request().postData() ?? "").includes("variant_id")
  );
  await a.page.getByRole("button", { name: /agregar al carrito|añadir al carrito/i }).first().click();
  await saved; // the cart is in the database

  const b = await signedInPage(browser);
  await b.page.goto("/es/carrito");
  await expect(b.page.getByText(/Playera/).first()).toBeVisible({ timeout: 15_000 });

  // leave the account's cart empty
  await expect(b.page.getByRole("button", { name: /^eliminar$/i }).first()).toBeVisible();
  while (await b.page.getByRole("button", { name: /^eliminar$/i }).count()) {
    await b.page.getByRole("button", { name: /^eliminar$/i }).first().click();
  }
  await b.page.waitForResponse((r) => r.url().includes("save_my_cart") && (r.request().postData() ?? "").includes('"p_items":[]'));
  await a.context.close();
  await b.context.close();
});
