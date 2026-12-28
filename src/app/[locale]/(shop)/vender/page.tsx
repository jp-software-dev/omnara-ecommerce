import { pageTitle } from "@/lib/page-title";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import { getAppSettings, getMySellerApplication } from "@/lib/supabase/queries";
import { CheckoutStepper } from "@/components/shop/checkout-stepper";
import { buttonVariants } from "@/components/ui/button";
import { ApplicationForm } from "./application-form";

export const generateMetadata = pageTitle("Vender en Omnara", "Sell on Omnara");

export default async function SellPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const tr = await getTranslations({ locale, namespace: "venderPage" });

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
    eyebrow: tr("startSelling"),
    title: tr("shapeYourStore"),
    intro: tr("openYourOwnBusinessInside"),
    loginPrompt: tr("signInToApply"),
    login: tr("signIn"),
    alreadySeller: tr("youAlreadySellOnOmnara"),
    panel: tr("goToYourPanel"),
    pendingTitle: tr("applicationSentPendingApproval"),
    pending: tr("yourApplicationIsUnderReview"),
    rejected: tr("yourLastApplicationWasNot"),
    reason: tr("reason"),
    again: tr("youCanSendANew"),
    formTitle: tr("yourApplicationDetails"),
    flowTitle: tr("fromYourAccountToYour"),
    flow: [
      tr("sendYourApplication"),
      tr("weReviewYourIdentity"),
      tr("weEnableYourBusiness"),
    ],
    flowNote: tr("approvalIsRequiredBeforeYou"),
    feeTitle: tr("clearCommissions"),
    feeText: tr("onTheAmountOfThe"),
    feeExample: tr("saleOf100CommissionOf", {p0: num(fee), p1: num(100 - fee)}),
    handyTitle: tr("haveAtHand"),
    handy: [
      tr("anOfficialId"),
      tr("yourBusinessNameAndDescription"),
      tr("aContactPhoneNumber"),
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
            tr("typeAccount"),
            tr("verificationStore"),
            tr("reviewApplication"),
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