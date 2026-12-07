"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import {
  sellerApplicationSchema,
  sellerApplicationStep1,
  sellerApplicationStep2,
  sellerApplicationStep3,
} from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NumericInput } from "@/components/ui/numeric-input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { submitSellerApplication } from "./actions";

const DOC_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const DOC_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};
const MAX_BYTES = 5 * 1024 * 1024;

type SellerType = "professional" | "individual";

export function ApplicationForm({ locale }: { locale: string }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [sellerType, setSellerType] = useState<SellerType>("professional");
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [requestedSlug, setRequestedSlug] = useState("");
  const [documentPath, setDocumentPath] = useState("");
  const [legalName, setLegalName] = useState("");
  const [taxId, setTaxId] = useState("");
  const [representativeName, setRepresentativeName] = useState("");
  const [fiscalAddress, setFiscalAddress] = useState("");
  const [bankHolder, setBankHolder] = useState("");
  const [bankAccountLast4, setBankAccountLast4] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  const en = locale === "en";
  const t = {
    stepOf: (n: number) => (en ? `Step ${n} of 3` : `Paso ${n} de 3`),
    step1: en ? "Type and details" : "Tipo y datos",
    step2: en ? "Tax and bank details" : "Datos fiscales y bancarios",
    step3: en ? "Terms and confirmation" : "Términos y confirmación",
    type: en ? "How do you sell?" : "¿Cómo vendes?",
    individual: en ? "Individual" : "Particular",
    individualHint: en ? "You sell your own things, occasionally." : "Vendes tus propias cosas, de forma ocasional.",
    professional: en ? "Professional" : "Profesional",
    professionalHint: en ? "A business or a regular seller." : "Un negocio o un vendedor frecuente.",
    name: en ? "Business name" : "Nombre del negocio",
    description: en ? "What do you sell?" : "¿Qué vendes?",
    phone: en ? "Contact phone" : "Teléfono de contacto",
    country: en ? "Country" : "País",
    mexico: en ? "Mexico (the only country for now)" : "México (por ahora el único país)",
    city: en ? "City" : "Ciudad",
    state: en ? "State" : "Estado",
    slug: en ? "Store address (optional)" : "Dirección de tu tienda (opcional)",
    slugHint: en
      ? "Lowercase letters, numbers and hyphens, e.g. my-store. The team confirms it."
      : "Minúsculas, números y guiones, p. ej. mi-tienda. El equipo la confirma.",
    document: en ? "Identity document" : "Documento de identificación",
    documentHint: en
      ? "Student ID or official ID (JPG, PNG, WebP or PDF, up to 5 MB). Only the Omnara team can see it."
      : "Credencial de estudiante o identificación oficial (JPG, PNG, WebP o PDF, hasta 5 MB). Solo el equipo de Omnara puede verlo.",
    legalName: en ? "Legal name or company name" : "Nombre o razón social",
    taxId: en ? "Tax ID (RFC)" : "RFC",
    representative: en ? "Legal representative" : "Representante legal",
    fiscalAddress: en ? "Tax address" : "Domicilio fiscal",
    bankHolder: en ? "Account holder" : "Titular de la cuenta",
    last4: en ? "Last 4 digits of the account" : "Últimos 4 dígitos de la cuenta",
    last4Hint: en
      ? "We only keep these 4 digits. Never type the full account number."
      : "Solo guardamos estos 4 dígitos. Nunca escribas el número completo de la cuenta.",
    summary: en ? "Review your application" : "Revisa tu solicitud",
    terms: en
      ? "I accept the terms and conditions and confirm that the information is true."
      : "Acepto los términos y condiciones y confirmo que la información es verdadera.",
    next: en ? "Continue" : "Continuar",
    back: en ? "Back" : "Atrás",
    submit: en ? "Send application" : "Enviar solicitud",
    sending: en ? "Sending..." : "Enviando...",
    sent: en ? "Application sent. We will review it soon." : "Solicitud enviada. La revisaremos pronto.",
  };

  const step1Data = {
    sellerType,
    businessName,
    description,
    phone,
    country: "MX" as const,
    city,
    state,
    requestedSlug,
    documentPath,
  };
  const step2Data = { legalName, taxId, representativeName, fiscalAddress, bankHolder, bankAccountLast4 };

  /** Uploads the chosen document once and keeps its path. */
  async function ensureDocument(): Promise<string | null> {
    if (documentPath) return documentPath;
    const file = fileRef.current?.files?.[0];
    if (!file) {
      toast.error(en ? "Attach your identity document." : "Adjunta tu documento de identificación.");
      return null;
    }
    if (!DOC_TYPES.includes(file.type)) {
      toast.error(en ? "Use a JPG, PNG, WebP or PDF file." : "Usa un archivo JPG, PNG, WebP o PDF.");
      return null;
    }
    if (file.size > MAX_BYTES) {
      toast.error(en ? "The file is larger than 5 MB." : "El archivo pesa más de 5 MB.");
      return null;
    }
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error(en ? "Sign in again." : "Vuelve a iniciar sesión.");
    // The first folder must be the applicant's id: the storage policy only
    // lets a user add files to their own folder.
    const path = `${user.id}/${crypto.randomUUID()}.${DOC_EXT[file.type]}`;
    const { error } = await supabase.storage
      .from("seller-documents")
      .upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw new Error(error.message);
    setDocumentPath(path);
    return path;
  }

  async function goNext() {
    setLoading(true);
    try {
      if (step === 1) {
        const path = await ensureDocument();
        if (!path) return;
        const parsed = sellerApplicationStep1.safeParse({ ...step1Data, documentPath: path });
        if (!parsed.success) return void toast.error(parsed.error.issues[0]?.message);
        setStep(2);
      } else if (step === 2) {
        const parsed = sellerApplicationStep2.safeParse(step2Data);
        if (!parsed.success) return void toast.error(parsed.error.issues[0]?.message);
        if (sellerType === "professional" && representativeName.trim().length < 2) {
          return void toast.error("Escribe el nombre del representante.");
        }
        setStep(3);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (step !== 3) return void goNext();
    const accepted = sellerApplicationStep3.safeParse({ acceptedTerms });
    if (!accepted.success) return void toast.error(accepted.error.issues[0]?.message);
    const full = sellerApplicationSchema.safeParse({ ...step1Data, ...step2Data, acceptedTerms });
    if (!full.success) return void toast.error(full.error.issues[0]?.message);

    setLoading(true);
    try {
      await submitSellerApplication(full.data);
      toast.success(t.sent);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  const typeCard = (value: SellerType, label: string, hint: string) => (
    <label
      className={cn(
        "flex cursor-pointer flex-col gap-1 rounded-xl border-2 p-4 transition-colors",
        sellerType === value ? "border-primary bg-brand-soft/40" : "hover:bg-muted"
      )}
    >
      <span className="flex items-center gap-2 font-semibold">
        <input
          type="radio"
          name="seller-type"
          value={value}
          checked={sellerType === value}
          onChange={() => setSellerType(value)}
          className="accent-[var(--primary)]"
        />
        {label}
      </span>
      <span className="text-sm text-muted-foreground">{hint}</span>
    </label>
  );

  const titles = { 1: t.step1, 2: t.step2, 3: t.step3 } as const;

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl rounded-2xl border bg-card p-6 md:p-8">
      <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">{t.stepOf(step)}</p>
      <h2 className="mt-1 mb-5 text-xl font-semibold">{titles[step]}</h2>

      <FieldGroup>
        {step === 1 ? (
          <>
            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="mb-2 text-sm font-medium">{t.type}</legend>
              {typeCard("individual", t.individual, t.individualHint)}
              {typeCard("professional", t.professional, t.professionalHint)}
            </fieldset>
            <Field>
              <FieldLabel htmlFor="app-name">{t.name}</FieldLabel>
              <Input id="app-name" value={businessName} maxLength={80} onChange={(e) => setBusinessName(e.target.value)} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="app-description">{t.description}</FieldLabel>
              <Textarea id="app-description" value={description} maxLength={500} onChange={(e) => setDescription(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="app-phone">{t.phone}</FieldLabel>
              <NumericInput kind="phone" id="app-phone" value={phone} maxLength={30} onValueChange={setPhone} />
            </Field>
            <Field>
              <FieldLabel htmlFor="app-country">{t.country}</FieldLabel>
              <Input id="app-country" value={t.mexico} disabled readOnly />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="app-city">{t.city}</FieldLabel>
                <Input id="app-city" value={city} maxLength={60} onChange={(e) => setCity(e.target.value)} required />
              </Field>
              <Field>
                <FieldLabel htmlFor="app-state">{t.state}</FieldLabel>
                <Input id="app-state" value={state} maxLength={60} onChange={(e) => setState(e.target.value)} required />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="app-slug">{t.slug}</FieldLabel>
              <Input
                id="app-slug"
                value={requestedSlug}
                maxLength={60}
                onChange={(e) => setRequestedSlug(e.target.value.toLowerCase())}
              />
              <p className="text-xs text-muted-foreground">{t.slugHint}</p>
            </Field>
            <Field>
              <FieldLabel htmlFor="app-doc">{t.document}</FieldLabel>
              <input
                id="app-doc"
                ref={fileRef}
                type="file"
                accept={DOC_TYPES.join(",")}
                required={!documentPath}
                onChange={() => setDocumentPath("")}
                className="text-sm text-muted-foreground file:mr-3 file:h-9 file:rounded-lg file:border-0 file:bg-brand-soft file:px-3 file:text-sm file:font-semibold file:text-brand-strong"
              />
              <p className="text-xs text-muted-foreground">{t.documentHint}</p>
            </Field>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Field>
              <FieldLabel htmlFor="app-legal">{t.legalName}</FieldLabel>
              <Input id="app-legal" value={legalName} maxLength={120} onChange={(e) => setLegalName(e.target.value)} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="app-rfc">{t.taxId}</FieldLabel>
              <Input id="app-rfc" value={taxId} maxLength={13} onChange={(e) => setTaxId(e.target.value.toUpperCase())} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="app-rep">{t.representative}</FieldLabel>
              <Input
                id="app-rep"
                value={representativeName}
                maxLength={120}
                onChange={(e) => setRepresentativeName(e.target.value)}
                required={sellerType === "professional"}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="app-fiscal">{t.fiscalAddress}</FieldLabel>
              <Textarea id="app-fiscal" value={fiscalAddress} maxLength={250} onChange={(e) => setFiscalAddress(e.target.value)} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="app-holder">{t.bankHolder}</FieldLabel>
              <Input id="app-holder" value={bankHolder} maxLength={120} onChange={(e) => setBankHolder(e.target.value)} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="app-last4">{t.last4}</FieldLabel>
              <Input
                id="app-last4"
                value={bankAccountLast4}
                inputMode="numeric"
                autoComplete="off"
                maxLength={4}
                onChange={(e) => setBankAccountLast4(e.target.value.replace(/\D/g, ""))}
                required
              />
              <p className="text-xs text-muted-foreground">{t.last4Hint}</p>
            </Field>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <div className="rounded-xl bg-background p-4">
              <p className="font-semibold">{t.summary}</p>
              <dl className="mt-3 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
                <dt className="text-muted-foreground">{t.type}</dt>
                <dd>{sellerType === "professional" ? t.professional : t.individual}</dd>
                <dt className="text-muted-foreground">{t.name}</dt>
                <dd>{businessName}</dd>
                <dt className="text-muted-foreground">{t.city}</dt>
                <dd>
                  {city}, {state}
                </dd>
                <dt className="text-muted-foreground">{t.legalName}</dt>
                <dd>{legalName}</dd>
                <dt className="text-muted-foreground">{t.taxId}</dt>
                <dd>{taxId}</dd>
                <dt className="text-muted-foreground">{t.last4}</dt>
                <dd>•••• {bankAccountLast4}</dd>
              </dl>
            </div>
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 size-4 accent-[var(--primary)]"
              />
              <span>{t.terms}</span>
            </label>
          </>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          {step > 1 ? (
            <Button type="button" variant="outline" size="lg" className="h-11" onClick={() => setStep((step - 1) as 1 | 2)} disabled={loading}>
              {t.back}
            </Button>
          ) : (
            <span />
          )}
          {step < 3 ? (
            <Button type="button" size="lg" className="h-11" onClick={goNext} disabled={loading}>
              {loading ? t.sending : t.next}
            </Button>
          ) : (
            <Button type="submit" size="lg" className="h-11" disabled={loading}>
              {loading ? t.sending : t.submit}
            </Button>
          )}
        </div>
      </FieldGroup>
    </form>
  );
}
