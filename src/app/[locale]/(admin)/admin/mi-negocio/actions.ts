"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { normalizeWebsite } from "@/lib/website-url";

// La tienda guarda el catálogo en caché corta; un cambio hecho aquí debe verse de inmediato.
function invalidateCatalog() {
  revalidateTag("catalog", "max");
}

// Logo y banner solo pueden venir de nuestro bucket (o ir vacíos).
const PRODUCT_IMAGES_PREFIX = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-images/`;

function assertBucketImageUrl(url: string) {
  if (url !== "" && !url.startsWith(PRODUCT_IMAGES_PREFIX)) {
    throw new Error("La imagen debe subirse desde la aplicación.");
  }
}

const daysField = (max: number) => z.number().int().min(0).max(max).nullable();

const myBusinessProfileSchema = z
  .object({
    name: z.string().trim().min(2, "El nombre es obligatorio.").max(80, "El nombre es demasiado largo."),
    tagline: z.string().trim().max(120, "El lema es demasiado largo (máximo 120 caracteres)."),
    description: z.string().trim().max(2000, "La descripción es demasiado larga."),
    logoUrl: z.string(),
    bannerUrl: z.string(),
    city: z.string().trim().max(60, "La ciudad es demasiado larga."),
    state: z.string().trim().max(60, "El estado es demasiado largo."),
    website: z
      .string()
      .trim()
      .max(300, "El enlace es demasiado largo.")
      .refine((value) => value === "" || normalizeWebsite(value) !== null, "El sitio web debe ser una dirección http o https válida, por ejemplo mitienda.com."),
    sellerType: z.enum(["professional", "individual"]),
    prepDaysMin: daysField(60),
    prepDaysMax: daysField(60),
    returnWindowDays: daysField(90),
    returnShippingPaidBy: z.enum(["buyer", "seller"]),
  })
  .refine(
    (d) => d.prepDaysMin === null || d.prepDaysMax === null || d.prepDaysMin <= d.prepDaysMax,
    { message: "Los días de preparación mínimos no pueden ser más que los máximos." }
  );

export type MyBusinessProfileInput = z.input<typeof myBusinessProfileSchema>;

export async function updateMyBusinessProfile(rawInput: MyBusinessProfileInput) {
  const parsed = myBusinessProfileSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Datos inválidos.");
  }
  const input = parsed.data;
  assertBucketImageUrl(input.logoUrl);
  assertBucketImageUrl(input.bannerUrl);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Debes iniciar sesión.");

  // Los campos de verificación (verified_at, is_official) NO se tocan aquí:
  // los protege un trigger en la base de datos.
  const { data, error } = await supabase
    .from("businesses")
    .update({
      name: input.name,
      description: input.description || null,
      logo_url: input.logoUrl || null,
      banner_url: input.bannerUrl || null,
      tagline: input.tagline || null,
      city: input.city || null,
      state: input.state || null,
      website_url: input.website ? normalizeWebsite(input.website) : null,
      seller_type: input.sellerType,
      return_shipping_paid_by: input.returnShippingPaidBy,
      // Si el campo viene vacío no se envía, para no pisar el valor que ya tiene la base.
      ...(input.prepDaysMin !== null ? { shipping_prep_days_min: input.prepDaysMin } : {}),
      ...(input.prepDaysMax !== null ? { shipping_prep_days_max: input.prepDaysMax } : {}),
      ...(input.returnWindowDays !== null ? { return_window_days: input.returnWindowDays } : {}),
    })
    .eq("owner_id", user.id)
    .select("id");
  if (error) throw error;
  if (data.length === 0) {
    throw new Error("No se encontró un negocio asociado a tu cuenta.");
  }

  revalidatePath("/[locale]/(admin)/admin/mi-negocio", "page");
  invalidateCatalog();
}