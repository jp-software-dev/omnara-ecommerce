import type { Metadata } from "next";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://omnara-ecommerce.vercel.app").replace(/\/$/, "");

/** URL de una ruta en cada idioma; `path` empieza con "/" o es "" para el inicio. */
export function localizedUrls(path: string) {
  return { es: `${SITE_URL}/es${path}`, en: `${SITE_URL}/en${path}` };
}

export function pageMetadata(locale: string, path: string, title: string, description?: string, image?: string): Metadata {
  const urls = localizedUrls(path);
  const canonical = locale === "en" ? urls.en : urls.es;
  const text = description?.slice(0, 160) || undefined;
  return {
    title,
    description: text,
    alternates: { canonical, languages: { ...urls, "x-default": urls.es } },
    openGraph: { title, description: text, url: canonical, siteName: "Omnara", images: image ? [image] : undefined },
  };
}

/** JSON para `<script type="application/ld+json">`: `<` se escapa para que no cierre la etiqueta. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
