import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { getMessages } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Providers } from "@/components/providers";
import { getCachedAppSettings } from "@/lib/supabase/queries";
import { SITE_URL } from "@/lib/seo";
import "../globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  // Solo se usa en números de pedido y en el panel: que no compita con la primera carga.
  preload: false,
  subsets: ["latin"],
});

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const en = locale === "en";
  return {
    metadataBase: new URL(SITE_URL),
    title: en ? "Omnara — everything in one place" : "Omnara — todo en un solo lugar",
    description: en ? "Omnara: a multi-category e-commerce platform." : "Omnara: plataforma de e-commerce multi-categoría.",
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const [messages, appSettings] = await Promise.all([getMessages(), getCachedAppSettings()]);

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider messages={messages}>
          <Providers usdExchangeRate={appSettings.usd_exchange_rate}>{children}</Providers>
        </NextIntlClientProvider>
        {/* Solo en Vercel: fuera de ahí el script no existe. */}
        {process.env.VERCEL ? <SpeedInsights /> : null}
      </body>
    </html>
  );
}
