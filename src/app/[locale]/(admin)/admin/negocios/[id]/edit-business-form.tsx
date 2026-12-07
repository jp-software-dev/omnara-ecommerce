"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { updateBusiness } from "../../actions";

type SellerType = "professional" | "individual";

export function EditBusinessForm({
  locale,
  businessId,
  initial,
}: {
  locale: string;
  businessId: string;
  initial: {
    name: string;
    description: string;
    logoUrl: string;
    bannerUrl: string;
    isActive: boolean;
    tagline: string;
    city: string;
    state: string;
    sellerType: SellerType;
    verified: boolean;
    isOfficial: boolean;
  };
}) {
  const router = useRouter();
  const tb = useTranslations("adminBusiness");
  const [name, setName] = useState(initial.name);
  const [description, setDescription] = useState(initial.description);
  const [logoUrl, setLogoUrl] = useState(initial.logoUrl);
  const [bannerUrl, setBannerUrl] = useState(initial.bannerUrl);
  const [isActive, setIsActive] = useState(initial.isActive);
  const [tagline, setTagline] = useState(initial.tagline);
  const [city, setCity] = useState(initial.city);
  const [state, setState] = useState(initial.state);
  const [sellerType, setSellerType] = useState<SellerType>(initial.sellerType);
  const [verified, setVerified] = useState(initial.verified);
  const [isOfficial, setIsOfficial] = useState(initial.isOfficial);
  const [loading, setLoading] = useState(false);

  const t = {
    name: locale === "en" ? "Business name" : "Nombre del negocio",
    description: locale === "en" ? "Description" : "Descripción",
    logo: locale === "en" ? "Logo" : "Logo",
    banner: locale === "en" ? "Banner" : "Banner",
    active: locale === "en" ? "Active (visible to customers)" : "Activo (visible a clientes)",
    save: locale === "en" ? "Save changes" : "Guardar cambios",
    saving: locale === "en" ? "Saving..." : "Guardando...",
    success: locale === "en" ? "Business updated." : "Negocio actualizado.",
  };

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      await updateBusiness(businessId, {
        name,
        description,
        logoUrl,
        bannerUrl,
        isActive,
        tagline,
        city,
        state,
        sellerType,
        verified,
        isOfficial,
      });
      toast.success(t.success);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-8 rounded-2xl border bg-card p-6 md:p-8">
      <section className="space-y-4">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="edit-business-name">{t.name}</FieldLabel>
            <Input id="edit-business-name" value={name} onChange={(e) => setName(e.target.value)} required />
          </Field>
          <Field>
            <FieldLabel htmlFor="edit-business-description">{t.description}</FieldLabel>
            <Textarea
              id="edit-business-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <ImageUploadField
            locale={locale}
            label={t.logo}
            hint={locale === "en" ? "Square image works best." : "Funciona mejor una imagen cuadrada."}
            kind="business-logo"
            value={logoUrl}
            onChange={setLogoUrl}
          />
          <ImageUploadField
            locale={locale}
            label={t.banner}
            hint={locale === "en" ? "Wide image, about 3:1." : "Imagen ancha, aproximadamente 3:1."}
            kind="business-banner"
            value={bannerUrl}
            onChange={setBannerUrl}
            wide
          />
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={isActive} onCheckedChange={(checked) => setIsActive(checked === true)} />
            {t.active}
          </label>
        </FieldGroup>
      </section>

      <section className="space-y-4 border-t pt-8">
        <h2 className="text-lg font-semibold">{tb("profileTitle")}</h2>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="edit-business-tagline">{tb("tagline")}</FieldLabel>
            <Input
              id="edit-business-tagline"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              maxLength={120}
            />
            <p className="text-xs text-muted-foreground">{tb("taglineHint")}</p>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="edit-business-city">{tb("city")}</FieldLabel>
              <Input id="edit-business-city" value={city} onChange={(e) => setCity(e.target.value)} maxLength={60} />
            </Field>
            <Field>
              <FieldLabel htmlFor="edit-business-state">{tb("state")}</FieldLabel>
              <Input
                id="edit-business-state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                maxLength={60}
              />
            </Field>
          </div>
          <Field>
            <FieldLabel htmlFor="edit-business-type">{tb("sellerType")}</FieldLabel>
            <select
              id="edit-business-type"
              value={sellerType}
              onChange={(e) => setSellerType(e.target.value as SellerType)}
              className="h-10 rounded-lg border border-input bg-transparent px-2 text-sm sm:max-w-60 dark:bg-input/30"
            >
              <option value="professional" className="text-foreground">
                {tb("professional")}
              </option>
              <option value="individual" className="text-foreground">
                {tb("individual")}
              </option>
            </select>
          </Field>
        </FieldGroup>
      </section>

      <section className="space-y-4 border-t pt-8">
        <div>
          <h2 className="text-lg font-semibold">{tb("trustTitle")}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{tb("adminOnly")}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex items-start gap-3 rounded-xl border p-4 text-sm has-[[data-checked]]:border-brand-strong/40 has-[[data-checked]]:bg-brand-soft">
            <Checkbox
              className="mt-0.5"
              checked={verified}
              onCheckedChange={(checked) => setVerified(checked === true)}
            />
            <span>
              <span className="block font-medium">{tb("verified")}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{tb("verifiedHint")}</span>
            </span>
          </label>
          <label className="flex items-start gap-3 rounded-xl border p-4 text-sm has-[[data-checked]]:border-brand-strong/40 has-[[data-checked]]:bg-brand-soft">
            <Checkbox
              className="mt-0.5"
              checked={isOfficial}
              onCheckedChange={(checked) => setIsOfficial(checked === true)}
            />
            <span>
              <span className="block font-medium">{tb("official")}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{tb("officialHint")}</span>
            </span>
          </label>
        </div>
      </section>

      <Button type="submit" size="lg" className="h-11" disabled={loading}>
        {loading ? t.saving : t.save}
      </Button>
    </form>
  );
}
