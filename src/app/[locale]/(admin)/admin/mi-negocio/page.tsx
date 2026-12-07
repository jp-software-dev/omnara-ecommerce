import { getMyBusiness } from "@/lib/supabase/queries";
import { requireRole } from "@/lib/supabase/auth-helpers";
import { PageHeader } from "@/components/admin/dashboard-parts";
import { MyBusinessForm } from "./my-business-form";

export default async function MyBusinessPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const es = locale !== "en";
  await requireRole(["vendor", "admin"], locale);

  const business = await getMyBusiness();

  const t = {
    eyebrow: es ? "Mi negocio" : "My business",
    title: es ? "Mi negocio" : "My business",
    subtitle: es
      ? "Así se presenta tu tienda a los compradores."
      : "This is how your store appears to buyers.",
    none: es
      ? "Todavía no tienes un negocio asociado a tu cuenta. Pídele a un administrador que lo dé de alta."
      : "You don't have a business associated with your account yet. Ask an administrator to set one up for you.",
  };

  return (
    <main className="flex-1 p-6 md:p-10">
      <PageHeader eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />

      <div className="mt-6 max-w-3xl rounded-2xl border bg-card p-6 md:p-8">
        {business ? (
          <MyBusinessForm
            locale={locale}
            initial={{
              name: business.name,
              tagline: business.tagline ?? "",
              description: business.description ?? "",
              logoUrl: business.logo_url ?? "",
              bannerUrl: business.banner_url ?? "",
              city: business.city ?? "",
              state: business.state ?? "",
              website: business.website_url ?? "",
              sellerType: business.seller_type === "individual" ? "individual" : "professional",
              prepDaysMin: String(business.shipping_prep_days_min ?? ""),
              prepDaysMax: String(business.shipping_prep_days_max ?? ""),
              returnWindowDays: String(business.return_window_days ?? ""),
              returnShippingPaidBy: business.return_shipping_paid_by === "seller" ? "seller" : "buyer",
            }}
          />
        ) : (
          <p className="text-sm text-muted-foreground">{t.none}</p>
        )}
      </div>
    </main>
  );
}