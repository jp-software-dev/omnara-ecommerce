const DEFAULT_SITE_URL = "https://omnara-ecommerce.vercel.app";

type Env = Record<string, string | undefined>;

/**
 * Origen para las URL de regreso del pago. La cabecera `Host` la controla quien hace la
 * petición: solo se respeta si es una dirección conocida del sitio; si no, se usa la pública.
 */
export function returnOrigin(host: string | null, env: Env = process.env): string {
  const site = (env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL).replace(/\/$/, "");
  if (!host) return site;
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return `http://${host}`;
  const known = [env.VERCEL_PROJECT_PRODUCTION_URL, env.VERCEL_URL, env.VERCEL_BRANCH_URL, new URL(site).host];
  return known.includes(host) ? `https://${host}` : site;
}
