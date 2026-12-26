import { redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { needsSecondFactor } from "@/lib/second-factor";
import { SecondFactorSettings } from "./second-factor-settings";

export default async function SecurityPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const en = locale === "en";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect({ href: "/login", locale });
    return null;
  }
  const { data: level } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (needsSecondFactor(level)) redirect({ href: "/verificacion", locale });

  return (
    <main>
      <h1 className="text-3xl font-semibold tracking-tight">{en ? "Security" : "Seguridad"}</h1>
      <p className="mt-2 text-muted-foreground">
        {en
          ? "Two-step verification asks for a code from your phone when you sign in."
          : "La verificación en dos pasos pide un código de tu teléfono al iniciar sesión."}
      </p>
      <SecondFactorSettings en={en} />
    </main>
  );
}
