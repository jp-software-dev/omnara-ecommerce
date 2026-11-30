import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getCachedCategories } from "@/lib/supabase/queries";
import { pickLocale } from "@/lib/format";

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-semibold text-white">{title}</span>
      {children}
    </div>
  );
}

const linkClass = "text-sm text-white/60 transition-colors hover:text-white";

export async function Footer() {
  const t = await getTranslations("common");
  const locale = await getLocale();
  const categories = await getCachedCategories();
  const es = locale !== "en";
  const year = new Date().getFullYear();

  return (
    <footer className="mt-8 border-t border-white/10 bg-neutral-950 text-white/60">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xl font-semibold tracking-tight text-white">{t("brand")}</p>
            <p className="mt-3 max-w-xs text-sm">
              {es ? "Todo en un solo lugar (demo)." : "Everything in one place (demo)."}
            </p>
          </div>

          <Column title={es ? "Comprar" : "Shop"}>
            {categories.map((category) => (
              <Link key={category.id} href={`/categoria/${category.slug}`} className={linkClass}>
                {pickLocale(category.name, locale)}
              </Link>
            ))}
          </Column>

          <Column title={es ? "Vender" : "Sell"}>
            <Link href="/vender" className={linkClass}>
              {es ? "Vende en Omnara" : "Sell on Omnara"}
            </Link>
            <Link href="/negocios" className={linkClass}>
              {es ? "Negocios" : "Businesses"}
            </Link>
          </Column>

          <Column title={es ? "Ayuda y políticas" : "Help & policies"}>
            <Link href="/ayuda" className={linkClass}>
              {es ? "Preguntas frecuentes" : "FAQ"}
            </Link>
            <Link href="/ayuda#envios" className={linkClass}>
              {es ? "Envíos y devoluciones" : "Shipping & returns"}
            </Link>
            <Link href="/contacto" className={linkClass}>
              {es ? "Contacto" : "Contact"}
            </Link>
            <Link href="/terminos" className={linkClass}>
              {es ? "Términos de servicio" : "Terms of service"}
            </Link>
            <Link href="/privacidad" className={linkClass}>
              {es ? "Aviso de privacidad" : "Privacy notice"}
            </Link>
          </Column>
        </div>

        <p className="mt-10 border-t border-white/10 pt-6 text-xs">
          © {year} {t("brand")}.{" "}
          {es
            ? "Proyecto educativo de demostración: ningún producto es real ni se vende realmente."
            : "Educational demo project: no product is real or actually sold."}
        </p>
      </div>
    </footer>
  );
}