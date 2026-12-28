import { BadgeCheck, CreditCard, PackageCheck, ShoppingBag } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function AuthShell({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const t = await getTranslations("common");
  const es = locale !== "en";

  const points = [
    { icon: BadgeCheck, text: es ? "Conoce a cada vendedor" : "Know every seller" },
    { icon: CreditCard, text: es ? "Un pago para toda tu compra" : "One payment for your whole order" },
    { icon: PackageCheck, text: es ? "Envíos separados, seguimiento claro" : "Separate shipments, clear tracking" },
  ];

  const logo = (
    <>
      <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <ShoppingBag className="size-4" />
      </div>
      {t("brand")}
    </>
  );

  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-[1.05fr_1fr]">
      <aside className="hidden flex-col justify-between bg-neutral-950 p-12 text-white lg:flex dark:bg-card">
        <Link href="/" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          {logo}
        </Link>

        <div>
          <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-strong">
            {es ? "Tiendas y personas. Más posibilidades." : "Stores and people. More possibilities."}
          </span>
          <h2 className="mt-6 text-4xl leading-tight font-semibold tracking-tight">
            {es ? (
              <>
                Lo que buscas,
                <br />
                con quien lo tiene.
              </>
            ) : (
              <>
                What you re looking for,
                <br />
                from who has it.
              </>
            )}
          </h2>
          <ul className="mt-8 space-y-3 text-white/70">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <Icon className="size-5 text-primary" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-white/50">
          {es
            ? "Proyecto de demostración. Ningún producto real se vende realmente."
            : "Demo project. No real product is actually sold."}
        </p>
      </aside>

      <div className="flex flex-col justify-center px-6 py-10 sm:px-10">
        <Link
          href="/"
          className="mb-8 flex items-center gap-2 self-center text-xl font-semibold tracking-tight lg:hidden"
        >
          {logo}
        </Link>
        <div className="mx-auto w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}