import { pageTitle } from "@/lib/page-title";
import Image from "next/image";
import { ArrowRight, BadgeCheck, MapPin } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getCachedActiveBusinesses, getCachedBusinessRatings } from "@/lib/supabase/queries";
import { BusinessRatingBadge } from "@/components/shop/business-rating";

const initialsOf = (name: string) =>
  name
    .split(/[\s·]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

export const generateMetadata = pageTitle("Tiendas", "Stores");

export default async function BusinessesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const es = locale !== "en";
  const businesses = await getCachedActiveBusinesses();
  const ratings = await getCachedBusinessRatings(businesses.map((business) => business.id));

  const t = {
    eyebrow: es ? "Tiendas" : "Stores",
    title: es ? "Negocios en Omnara" : "Businesses on Omnara",
    subtitle: es
      ? "Conoce a los negocios independientes que venden en Omnara. Cada tienda prepara y envía sus propios pedidos."
      : "Meet the independent businesses selling on Omnara. Each store prepares and ships its own orders.",
    count: (n: number) =>
      es
        ? `${n} ${n === 1 ? "tienda" : "tiendas"}`
        : `${n} ${n === 1 ? "store" : "stores"}`,
    empty: es ? "Todavía no hay negocios." : "No businesses yet.",
    official: es ? "Tienda oficial" : "Official store",
    professional: es ? "Profesional" : "Professional",
    individual: es ? "Particular" : "Individual",
    verified: es ? "Verificada" : "Verified",
    visit: es ? "Visitar tienda" : "Visit store",
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-16">
      <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">{t.eyebrow}</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">{t.title}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{t.subtitle}</p>

      {businesses.length === 0 ? (
        <p className="mt-10 text-sm text-muted-foreground">{t.empty}</p>
      ) : (
        <>
          <p className="mt-6 text-sm text-muted-foreground">{t.count(businesses.length)}</p>

          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {businesses.map((business) => {
              const location = [business.city, business.state].filter(Boolean).join(", ");
              const typeLabel = business.is_official
                ? t.official
                : business.seller_type === "individual"
                  ? t.individual
                  : t.professional;

              return (
                <Link
                  key={business.id}
                  href={`/negocio/${business.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-lg hover:shadow-foreground/5"
                >
                  <div className="relative aspect-[16/7] bg-brand-soft">
                    {business.banner_url ? (
                      <Image
                        src={business.banner_url}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : null}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start gap-3">
                      <div className="relative -mt-10 flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border-4 border-card bg-brand-soft font-heading text-sm font-semibold text-brand-strong">
                        {business.logo_url ? (
                          <Image
                            src={business.logo_url}
                            alt={business.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : (
                          initialsOf(business.name)
                        )}
                      </div>
                      <div className="min-w-0 pt-0.5">
                        <p className="flex items-center gap-1.5 truncate text-lg font-semibold leading-tight">
                          <span className="truncate">{business.name}</span>
                          {business.verified_at ? (
                            <BadgeCheck
                              className="size-4 shrink-0 text-brand-strong"
                              aria-label={t.verified}
                            />
                          ) : null}
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-brand-strong">{typeLabel}</p>
                      </div>
                    </div>

                    {business.tagline ? (
                      <p className="mt-3 line-clamp-2 text-sm font-medium">{business.tagline}</p>
                    ) : null}
                    {business.description ? (
                      <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                        {business.description}
                      </p>
                    ) : null}

                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <BusinessRatingBadge rating={ratings.get(business.id)} locale={locale} />
                      {location ? (
                        <span className="flex items-center gap-1">
                          <MapPin className="size-3.5" />
                          {location}
                        </span>
                      ) : null}
                    </div>

                    <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-medium text-brand-strong group-hover:underline">
                      {t.visit}
                      <ArrowRight className="size-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}