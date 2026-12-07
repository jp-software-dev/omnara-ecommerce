"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NumericInput } from "@/components/ui/numeric-input";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { updateMyBusinessProfile } from "./actions";

export type MyBusinessInitial = {
  name: string;
  tagline: string;
  website: string;
  description: string;
  logoUrl: string;
  bannerUrl: string;
  city: string;
  state: string;
  sellerType: "professional" | "individual";
  prepDaysMin: string;
  prepDaysMax: string;
  returnWindowDays: string;
  returnShippingPaidBy: "buyer" | "seller";
};

const toInt = (value: string) => (value.trim() === "" ? null : Number(value));

export function MyBusinessForm({
  locale,
  initial,
}: {
  locale: string;
  initial: MyBusinessInitial;
}) {
  const router = useRouter();
  const es = locale !== "en";
  const L = (esText: string, enText: string) => (es ? esText : enText);

  const [name, setName] = useState(initial.name);
  const [tagline, setTagline] = useState(initial.tagline);
  const [website, setWebsite] = useState(initial.website);
  const [description, setDescription] = useState(initial.description);
  const [logoUrl, setLogoUrl] = useState(initial.logoUrl);
  const [bannerUrl, setBannerUrl] = useState(initial.bannerUrl);
  const [city, setCity] = useState(initial.city);
  const [state, setState] = useState(initial.state);
  const [sellerType, setSellerType] = useState(initial.sellerType);
  const [prepDaysMin, setPrepDaysMin] = useState(initial.prepDaysMin);
  const [prepDaysMax, setPrepDaysMax] = useState(initial.prepDaysMax);
  const [returnWindowDays, setReturnWindowDays] = useState(initial.returnWindowDays);
  const [returnShippingPaidBy, setReturnShippingPaidBy] = useState(initial.returnShippingPaidBy);
  const [loading, setLoading] = useState(false);

  const t = {
    identity: L("Identidad de la tienda", "Store identity"),
    name: L("Nombre del negocio", "Business name"),
    tagline: L("Lema", "Tagline"),
    website: L("Sitio web", "Website"),
    websiteHint: L(
      "Opcional. Se muestra como enlace en el perfil público de tu tienda. Solo direcciones http o https.",
      "Optional. Shown as a link on your store's public profile. Only http or https addresses."
    ),
    taglineHint: L(
      "Una frase corta que aparece bajo el nombre de tu tienda.",
      "A short line shown under your store name."
    ),
    description: L("Descripción", "Description"),
    logo: "Logo",
    banner: "Banner",
    location: L("Ubicación y tipo de vendedor", "Location and seller type"),
    city: L("Ciudad", "City"),
    state: L("Estado", "State"),
    sellerType: L("Tipo de vendedor", "Seller type"),
    professional: L("Profesional (negocio o empresa)", "Professional (business or company)"),
    individual: L("Particular (persona)", "Individual (person)"),
    policies: L("Envíos y devoluciones", "Shipping and returns"),
    prepMin: L("Preparación: mínimo (días)", "Preparation: minimum (days)"),
    prepMax: L("Preparación: máximo (días)", "Preparation: maximum (days)"),
    returnWindow: L("Plazo para devoluciones (días)", "Return window (days)"),
    returnHint: L(
      "Días que tiene el comprador para pedir una devolución.",
      "Days the buyer has to request a return."
    ),
    returnShipping: L("Quién paga el envío de la devolución", "Who pays return shipping"),
    paidByBuyer: L("El comprador", "The buyer"),
    paidBySeller: L("Mi tienda (el vendedor)", "My store (the seller)"),
    save: L("Guardar cambios", "Save changes"),
    saving: L("Guardando...", "Saving..."),
    success: L("Negocio actualizado.", "Business updated."),
  };

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      await updateMyBusinessProfile({
        name,
        tagline,
        website,
        description,
        logoUrl,
        bannerUrl,
        city,
        state,
        sellerType,
        prepDaysMin: toInt(prepDaysMin),
        prepDaysMax: toInt(prepDaysMax),
        returnWindowDays: toInt(returnWindowDays),
        returnShippingPaidBy,
      });
      toast.success(t.success);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : L("No se pudo guardar.", "Couldn't save.")
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">{t.identity}</h2>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="my-business-name">{t.name}</FieldLabel>
            <Input
              id="my-business-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="my-business-tagline">{t.tagline}</FieldLabel>
            <Input
              id="my-business-tagline"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              maxLength={120}
            />
            <p className="text-xs text-muted-foreground">{t.taglineHint}</p>
          </Field>
          <Field>
            <FieldLabel htmlFor="my-business-website">{t.website}</FieldLabel>
            <Input
              id="my-business-website"
              inputMode="url"
              autoComplete="url"
              placeholder="https://mitienda.com"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              maxLength={300}
            />
            <p className="text-xs text-muted-foreground">{t.websiteHint}</p>
          </Field>
          <Field>
            <FieldLabel htmlFor="my-business-description">{t.description}</FieldLabel>
            <Textarea
              id="my-business-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
            />
          </Field>
          <ImageUploadField
            locale={locale}
            label={t.logo}
            hint={L("Funciona mejor una imagen cuadrada.", "Square image works best.")}
            kind="business-logo"
            value={logoUrl}
            onChange={setLogoUrl}
          />
          <ImageUploadField
            locale={locale}
            label={t.banner}
            hint={L("Imagen ancha, aproximadamente 3:1.", "Wide image, about 3:1.")}
            kind="business-banner"
            value={bannerUrl}
            onChange={setBannerUrl}
            wide
          />
        </FieldGroup>
      </section>

      <section className="space-y-4 border-t pt-8">
        <h2 className="text-lg font-semibold">{t.location}</h2>
        <FieldGroup>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="my-business-city">{t.city}</FieldLabel>
              <Input
                id="my-business-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                maxLength={60}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="my-business-state">{t.state}</FieldLabel>
              <Input
                id="my-business-state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                maxLength={60}
              />
            </Field>
          </div>
          <Field>
            <FieldLabel htmlFor="my-business-type">{t.sellerType}</FieldLabel>
            <select
              id="my-business-type"
              value={sellerType}
              onChange={(e) => setSellerType(e.target.value as "professional" | "individual")}
              className="h-10 rounded-lg border border-input bg-transparent px-2 text-sm dark:bg-input/30"
            >
              <option value="professional" className="text-foreground">
                {t.professional}
              </option>
              <option value="individual" className="text-foreground">
                {t.individual}
              </option>
            </select>
          </Field>
        </FieldGroup>
      </section>

      <section className="space-y-4 border-t pt-8">
        <h2 className="text-lg font-semibold">{t.policies}</h2>
        <FieldGroup>
          <p className="text-sm text-muted-foreground">
            {L(
              "Por ahora Omnara envía todos los pedidos dentro de las 24 horas posteriores al pago; los días de preparación no cambian ese plazo.",
              "For now Omnara ships every order within 24 hours of payment; the preparation days do not change that deadline."
            )}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="my-business-prep-min">{t.prepMin}</FieldLabel>
              <NumericInput
                kind="integer"
                id="my-business-prep-min"
                maxLength={2}
                value={prepDaysMin}
                onValueChange={setPrepDaysMin}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="my-business-prep-max">{t.prepMax}</FieldLabel>
              <NumericInput
                kind="integer"
                id="my-business-prep-max"
                maxLength={2}
                value={prepDaysMax}
                onValueChange={setPrepDaysMax}
              />
            </Field>
          </div>
          <Field>
            <FieldLabel htmlFor="my-business-return-window">{t.returnWindow}</FieldLabel>
            <NumericInput
              kind="integer"
              id="my-business-return-window"
              maxLength={2}
              value={returnWindowDays}
              onValueChange={setReturnWindowDays}
              className="sm:max-w-48"
            />
            <p className="text-xs text-muted-foreground">{t.returnHint}</p>
          </Field>
          <Field>
            <FieldLabel htmlFor="my-business-return-shipping">{t.returnShipping}</FieldLabel>
            <select
              id="my-business-return-shipping"
              value={returnShippingPaidBy}
              onChange={(e) => setReturnShippingPaidBy(e.target.value as "buyer" | "seller")}
              className="h-10 rounded-lg border border-input bg-transparent px-2 text-sm dark:bg-input/30"
            >
              <option value="buyer" className="text-foreground">
                {t.paidByBuyer}
              </option>
              <option value="seller" className="text-foreground">
                {t.paidBySeller}
              </option>
            </select>
          </Field>
        </FieldGroup>
      </section>

      <Button type="submit" size="lg" className="h-11" disabled={loading}>
        {loading ? t.saving : t.save}
      </Button>
    </form>
  );
}