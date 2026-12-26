"use client";

import { useTurnstile } from "@/components/auth/turnstile";

import { useState } from "react";
import { useLocale } from "next-intl";
import { MailCheck } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { authErrorMessage } from "@/lib/auth-errors";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function ForgotPasswordForm({ className, ...props }: React.ComponentProps<"div">) {
  const [loading, setLoading] = useState(false);
  const captcha = useTurnstile();
  const en = useLocale() === "en";
  const t = {
    eyebrow: en ? "Your account" : "Tu cuenta",
    title: en ? "Recover your password" : "Recupera tu contraseña",
    subtitle: en ? "We'll email you a link to reset it" : "Te enviaremos un enlace para restablecerla",
    sent: en
      ? "If an account exists with that email, you'll get a link in a few minutes."
      : "Si existe una cuenta con ese correo, recibirás un enlace en unos minutos.",
    email: en ? "Email" : "Correo electrónico",
    emailPlaceholder: en ? "you@email.com" : "tu@correo.com",
    sending: en ? "Sending…" : "Enviando…",
    send: en ? "Send link" : "Enviar enlace",
    back: en ? "Back to sign in" : "Volver a iniciar sesión",
  };
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));

    setLoading(true);
    const supabase = createClient();
    // Auth pages aren't locale-prefixed in the redirect chosen here (matching
    // login-form/signup-form, which are Spanish-only) — read it from the
    // current URL so the link lands back on the right locale segment.
    const locale = window.location.pathname.split("/")[1] || "es";
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      captchaToken: captcha.token,
      redirectTo: `${window.location.origin}/${locale}/restablecer`,
    });
    captcha.reset();
    setLoading(false);

    if (error) {
      toast.error(authErrorMessage(error, en ? "en" : "es"));
      return;
    }

    setSent(true);
  }

  return (
    <div className={cn("flex flex-col gap-8", className)} {...props}>
      <div>
        <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">
          {t.eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t.title}</h1>
        <p className="mt-2 text-muted-foreground">{t.subtitle}</p>
      </div>

      {sent ? (
        <div className="flex gap-3 rounded-2xl bg-brand-soft p-5">
          <MailCheck className="mt-0.5 size-5 shrink-0 text-brand-strong" />
          <p className="text-sm text-muted-foreground">{t.sent}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">{t.email}</FieldLabel>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder={t.emailPlaceholder}
                required
                className="h-11 rounded-xl"
              />
            </Field>
            {captcha.widget}
            <Field>
              <Button type="submit" size="lg" className="h-12 w-full" disabled={loading || captcha.pending}>
                {loading ? t.sending : t.send}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      )}

      <p className="text-center text-sm">
        <Link href="/login" className="font-medium text-brand-strong hover:underline">
          {t.back}
        </Link>
      </p>
    </div>
  );
}