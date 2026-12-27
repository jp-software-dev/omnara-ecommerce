import type { MetadataRoute } from "next";
import { createPublicClient } from "@/lib/supabase/public";
import { localizedUrls } from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createPublicClient();
  const [products, categories, businesses] = await Promise.all([
    supabase.from("products").select("slug").eq("status", "active").limit(5000),
    supabase.from("categories").select("slug"),
    supabase.from("businesses").select("slug").eq("is_active", true),
  ]);

  const paths = [
    "",
    "/negocios",
    "/ayuda",
    "/contacto",
    "/vender",
    "/terminos",
    "/privacidad",
    ...(categories.data ?? []).map((row) => `/categoria/${row.slug}`),
    ...(businesses.data ?? []).map((row) => `/negocio/${row.slug}`),
    ...(products.data ?? []).map((row) => `/producto/${row.slug}`),
  ];

  return paths.flatMap((path) => {
    const languages = localizedUrls(path);
    return [languages.es, languages.en].map((url) => ({ url, alternates: { languages } }));
  });
}
