import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import { getAppSettings, getMySellerApplication } from "@/lib/supabase/queries";
import { CheckoutStepper } from "@/components/shop/checkout-stepper";
import { buttonVariants } from "@/components/ui/button";
import { ApplicationForm } from "./application-form";

export default async function SellPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const en = locale === "en";
  const L = (esText: string, enText: string) => (en ? enText : esText);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let role = "customer";
  if (user) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    role = profile?.role ?? "customer";
  }
  const [application, settings] = await Promise.all([
    user ? getMySellerApplication() : Promise.resolve(null),
    getAppSettings(),
  ]);

  const isSeller = role === "vendor" || role === "admin";
  const step: 1 | 3 = isSeller || application?.status === "pending" ? 3 : 1;

  const rate = settings.commission_bps / 100;
  const fee = 100 * (settings.commission_bps / 10000);
  const num = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

  const t = {
    eyebrow: L("Empieza a vender", "Start selling"),
    title: L("Dale forma a tu tienda", "Shape your store"),
    intro: L(
      "Abre tu propio negocio dentro del marketplace. Cuéntanos de qué se trata y adjunta una identificación; el equipo de Omnara revisa cada solicitud.",
      "Open your own business inside the marketplace. Tell us about it and attach an ID; the Omnara team reviews every application."
    ),
    loginPrompt: L("Inicia sesión para enviar tu solicitud.", "Sign in to apply."),
    login: L("Inicia sesión", "Sign in"),
    alreadySeller: L("Ya vendes en Omnara.", "You already sell on Omnara."),
    panel: L("Ir a tu panel", "Go to your panel"),
    pendingTitle: L("Solicitud enviada · Pendiente de aprobación", "Application sent · Pending approval"),
    pending: L(
      "Tu solicitud está en revisión. Activaremos tu negocio cuando sea aprobada.",
      "Your application is under review. We will enable your business once it is approved."
    ),
    rejected: L("Tu última solicitud no fue aprobada.", "Your last application was not approved."),
    reason: L("Motivo", "Reason"),
    again: L("Puedes enviar una nueva:", "You can send a new one:"),
    formTitle: L("Datos de tu solicitud", "Your application details"),
    flowTitle: L("De tu cuenta a tu tienda", "From your account to your store"),
    flow: [
      L("Envía tu solicitud", "Send your application"),
      L("Revisamos tu identidad", "We review your identity"),
      L("Activamos tu negocio", "We enable your business"),
    ],
    flowNote: L(
      "La aprobación es necesaria antes de publicar y vender.",
      "Approval is required before you can publish and sell."
    ),
    feeTitle: L("Comisiones claras", "Clear commissions"),
    feeText: L(
      "Sobre el importe del producto vendido. El envío no entra en esta base.",
      "On the amount of the product sold. Shipping is not part of this base."
    ),
    feeExample: L(
      `Venta de $100 → comisión de $${num(fee)} → neto de $${num(100 - fee)}`,
      `Sale of $100 → commission of $${num(fee)} → net of $${num(100 - fee)}`
    ),
    handyTitle: L("Ten a mano", "Have at hand"),
    handy: [
      L("Una identificación oficial", "An official ID"),
      L("Nombre y descripción de tu negocio", "Your business name and description"),
      L("Un teléfono de contacto", "A contact phone number"),
    ],
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-16">
      <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">{t.eyebrow}</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">{t.title}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{t.intro}</p>

      <div className="mt-8">
        <CheckoutStepper
          step={step}
          labels={[
            L("Tipo y cuenta", "Type & account"),
            L("Verificación y tienda", "Verification & store"),
            L("Revisión y solicitud", "Review & application"),
          ]}
        />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          {!user ? (
            <section className="rounded-2xl border bg-card p-6">
              <p className="text-sm">{t.loginPrompt}</p>
              <Link href="/login" className={cn(buttonVariants({ size: "lg" }), "mt-4")}>
                {t.login}
              </Link>
            </section>
          ) : isSeller ? (
            <section className="rounded-2xl border bg-card p-6">
              <p className="font-semibold">{t.alreadySeller}</p>
              <Link href="/admin" className={cn(buttonVariants({ size: "lg" }), "mt-4")}>
                {t.panel}
              </Link>
            </section>
          ) : application?.status === "pending" ? (
            <section className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-amber-900 dark:text-amber-200">
              <p className="font-semibold">{t.pendingTitle}</p>
              <p className="mt-2 font-medium">{application.business_name}</p>
              <p className="mt-1 text-sm">{t.pending}</p>
            </section>
          ) : (
            <>
              {application?.status === "rejected" ? (
                <div className="rounded-2xl border border-destructive/40 bg-card p-5 text-sm">
                  <p className="font-semibold">{t.rejected}</p>
                  {application.rejection_reason ? (
                    <p className="mt-1 text-muted-foreground">
                      {t.reason}: {application.rejection_reason}
                    </p>
                  ) : null}
                  <p className="mt-1 text-muted-foreground">{t.again}</p>
                </div>
              ) : null}
              <section className="rounded-2xl border bg-card p-6">
                <h2 className="mb-4 text-xl font-semibold">{t.formTitle}</h2>
                <ApplicationForm locale={locale} />
              </section>
            </>
          )}
        </div>

        <aside className="h-fit space-y-4">
          <div className="rounded-2xl bg-brand-soft p-6">
            <h2 className="text-xl font-semibold">{t.flowTitle}</h2>
            <ol className="mt-4 space-y-3">
              {t.flow.map((item, index) => (
                <li key={item} className="flex items-center gap-3 text-sm">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {index + 1}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs text-muted-foreground">{t.flowNote}</p>
          </div>

          <div className="rounded-2xl border bg-card p-6">
            <h2 className="text-xl font-semibold">{t.feeTitle}</h2>
            <p className="mt-3 font-heading text-4xl font-semibold text-brand-strong">
              {num(rate)} %
            </p>
            <p className="mt-3 text-sm text-muted-foreground">{t.feeText}</p>
            <p className="mt-3 text-sm font-medium">{t.feeExample}</p>
          </div>

          <div className="rounded-2xl border bg-card p-6">
            <h2 className="text-xl font-semibold">{t.handyTitle}</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {t.handy.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-0.5 text-brand-strong">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}