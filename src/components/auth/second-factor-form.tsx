"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function SecondFactorForm() {
  const router = useRouter();
  const en = useLocale() === "en";
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get("code")).trim();
    setLoading(true);
    const { mfa } = createClient().auth;
    const factors = await mfa.listFactors();
    const factor = factors.data?.totp[0];
    const result = factor
      ? await mfa.challengeAndVerify({ factorId: factor.id, code })
      : { error: factors.error ?? new Error("no factor") };
    setLoading(false);
    if (result.error) {
      toast.error(en ? "The code is not valid. Try the newest one." : "El código no es válido. Usa el más reciente.");
      return;
    }
    router.push("/");
    router.refresh();
  }

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">
          {en ? "Two-step verification" : "Verificación en dos pasos"}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {en ? "Enter the 6-digit code from your authenticator app." : "Escribe el código de 6 dígitos de tu aplicación de autenticación."}
        </p>
      </div>
      <form onSubmit={handleSubmit}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="code">{en ? "Code" : "Código"}</FieldLabel>
            <Input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required className="h-11 rounded-xl" />
          </Field>
          <Button type="submit" size="lg" className="h-12 w-full" disabled={loading}>
            {en ? "Verify" : "Verificar"}
          </Button>
          <Button type="button" variant="ghost" onClick={signOut}>
            {en ? "Sign out" : "Cerrar sesión"}
          </Button>
        </FieldGroup>
      </form>
    </div>
  );
}
