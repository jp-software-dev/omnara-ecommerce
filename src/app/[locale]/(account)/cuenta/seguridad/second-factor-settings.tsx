"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type Enrollment = { id: string; qr: string; secret: string };

export function SecondFactorSettings({ en }: { en: boolean }) {
  const [activeId, setActiveId] = useState<string | null | undefined>(undefined);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [busy, setBusy] = useState(false);
  const failed = en ? "Something went wrong. Try again." : "Algo salió mal. Intenta de nuevo.";

  const load = useCallback(async () => {
    const { data } = await createClient().auth.mfa.listFactors();
    setActiveId(data?.totp[0]?.id ?? null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    createClient()
      .auth.mfa.listFactors()
      .then(({ data }) => {
        if (!cancelled) setActiveId(data?.totp[0]?.id ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function start() {
    setBusy(true);
    const { mfa } = createClient().auth;
    // Un alta abandonada deja un factor sin verificar que impide crear otro.
    const { data: existing } = await mfa.listFactors();
    for (const factor of existing?.all ?? []) {
      if (factor.status === "unverified") await mfa.unenroll({ factorId: factor.id });
    }
    const { data, error } = await mfa.enroll({ factorType: "totp", issuer: "Omnara" });
    setBusy(false);
    if (error || !data) {
      toast.error(failed);
      return;
    }
    setEnrollment({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }

  async function confirm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enrollment) return;
    const code = String(new FormData(event.currentTarget).get("code")).trim();
    setBusy(true);
    const { error } = await createClient().auth.mfa.challengeAndVerify({ factorId: enrollment.id, code });
    setBusy(false);
    if (error) {
      toast.error(en ? "The code is not valid." : "El código no es válido.");
      return;
    }
    setEnrollment(null);
    toast.success(en ? "Two-step verification is on." : "La verificación en dos pasos está activa.");
    await load();
  }

  async function disable() {
    if (!activeId) return;
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.mfa.unenroll({ factorId: activeId });
    if (!error) await supabase.auth.refreshSession();
    setBusy(false);
    if (error) toast.error(failed);
    await load();
  }

  if (activeId === undefined) return null;

  if (activeId) {
    return (
      <section className="mt-8 space-y-4">
        <p className="font-medium">{en ? "Two-step verification is on." : "La verificación en dos pasos está activa."}</p>
        <Button variant="outline" onClick={disable} disabled={busy}>
          {en ? "Turn off" : "Desactivar"}
        </Button>
      </section>
    );
  }

  if (!enrollment) {
    return (
      <Button className="mt-8" onClick={start} disabled={busy}>
        {en ? "Turn on two-step verification" : "Activar verificación en dos pasos"}
      </Button>
    );
  }

  return (
    <form onSubmit={confirm} className="mt-8 max-w-sm space-y-4">
      <p className="text-sm">
        {en ? "Scan the code with your authenticator app, then type the 6 digits." : "Escanea el código con tu aplicación de autenticación y escribe los 6 dígitos."}
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element -- QR generado por Supabase como data URL */}
      <img src={enrollment.qr} alt={en ? "QR code" : "Código QR"} width={192} height={192} className="rounded-lg bg-white p-2" />
      <p className="text-xs break-all text-muted-foreground">
        {en ? "Or enter this key by hand: " : "O escribe esta clave a mano: "}
        {enrollment.secret}
      </p>
      <Field>
        <FieldLabel htmlFor="code">{en ? "Code" : "Código"}</FieldLabel>
        <Input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
      </Field>
      <Button type="submit" disabled={busy}>{en ? "Confirm" : "Confirmar"}</Button>
    </form>
  );
}
