import { pageTitle } from "@/lib/page-title";
import { ContactForm } from "@/components/shop/contact-form";

export const generateMetadata = pageTitle("Contacto", "Contact");

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const t = {
    title: locale === "en" ? "Contact us" : "Contáctanos",
    subtitle:
      locale === "en"
        ? "Questions about an order, a product, or anything else — send us a message."
        : "Dudas sobre un pedido, un producto o cualquier otra cosa — envíanos un mensaje.",
  };

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 md:py-10">
      <div>
        <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">{locale === "en" ? "Contact" : "Contacto"}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t.title}</h1>
      </div>
      <p className="mt-2 text-muted-foreground">{t.subtitle}</p>
      <ContactForm locale={locale} />
    </main>
  );
}
