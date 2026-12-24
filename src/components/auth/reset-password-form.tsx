"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { checkPasswordLeaked } from "@/app/actions/password";
import { authErrorMessage } from "@/lib/auth-errors";
import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function ResetPasswordForm({ className, ...props }: React.ComponentProps<"div">) {
  const router = useRouter();
  const en = useLocale() === "en";
  const t = {
    mismatch: en ? "Passwords don't match." : "Las contraseñas no coinciden.",
    tooShort: en ? "Password must be at least 8 characters." : "La contraseña debe tener al menos 8 caracteres.",
    expired: en ? "The link expired or was already used — request a new one." : "El enlace expiró o ya se usó — solicita uno nuevo.",
    leaked: en
      ? "That password appears in known data breaches. Choose a different one."
      : "Esa contraseña aparece en filtraciones de datos conocidas. Elige otra.",
    updated: en ? "Password updated." : "Contraseña actualizada.",
    eyebrow: en ? "Your account" : "Tu cuenta",
    title: en ? "Choose a new password" : "Elige una nueva contraseña",
    subtitle: en ? "Use at least 8 characters" : "Usa al menos 8 caracteres",
    newPassword: en ? "New password" : "Nueva contraseña",
    confirm: en ? "Confirm password" : "Confirmar contraseña",
    minimum: en ? "At least 8 characters." : "Mínimo 8 caracteres.",
    saving: en ? "Saving…" : "Guardando…",
    save: en ? "Save password" : "Guardar contraseña",
    back: en ? "Back to sign in" : "Volver a iniciar sesión",
  };
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    const confirmPassword = String(form.get("confirm-password"));

    if (password !== confirmPassword) {
      toast.error(t.mismatch);
      return;
    }
    if (password.length < 8) {
      toast.error(t.tooShort);
      return;
    }

    setLoading(true);
    if (await checkPasswordLeaked(password)) {
      setLoading(false);
      toast.error(t.leaked);
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      toast.error(authErrorMessage(error, en ? "en" : "es"));
      return;
    }

    // La contraseña nueva cierra las sesiones abiertas en otros dispositivos.
    await supabase.auth.signOut({ scope: "others" });

    toast.success(t.updated);
    router.push("/");
    router.refresh();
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

      <form onSubmit={handleSubmit}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="password">{t.newPassword}</FieldLabel>
            <Input id="password" name="password" type="password" required className="h-11 rounded-xl" />
            <FieldDescription>{t.minimum}</FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="confirm-password">{t.confirm}</FieldLabel>
            <Input
              id="confirm-password"
              name="confirm-password"
              type="password"
              required
              className="h-11 rounded-xl"
            />
          </Field>
          <Field>
            <Button type="submit" size="lg" className="h-12 w-full" disabled={loading}>
              {loading ? t.saving : t.save}
            </Button>
          </Field>
        </FieldGroup>
      </form>

      <p className="text-center text-sm">
        <Link href="/login" className="font-medium text-brand-strong hover:underline">
          {t.back}
        </Link>
      </p>
    </div>
  );
}