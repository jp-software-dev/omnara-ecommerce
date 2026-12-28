import type { Metadata } from "next";

/** `generateMetadata` de una página que solo necesita su propio título en cada idioma. */
export function pageTitle(es: string, en: string) {
  return async ({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> => {
    const { locale } = await params;
    return { title: `${locale === "en" ? en : es} — Omnara` };
  };
}
