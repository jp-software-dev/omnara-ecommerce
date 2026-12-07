import { z } from "zod";
import { isValidPhone } from "@/lib/numeric-input";

// Server-side validation for the admin/vendor forms. The browser already limits
// most of this, but anything a form sends can be forged, so every action parses
// its input here before touching the database. Messages are shown to the user.

export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const slug = z
  .string()
  .trim()
  .min(2, "El slug debe tener al menos 2 caracteres.")
  .max(80, "El slug es demasiado largo (máximo 80).")
  .regex(SLUG_RE, "El slug solo puede tener minúsculas, números y guiones.");

export const productSchema = z.object({
  slug,
  nameEs: z.string().trim().min(2, "El nombre en español es obligatorio.").max(120, "El nombre es demasiado largo (máximo 120)."),
  nameEn: z.string().trim().min(2, "El nombre en inglés es obligatorio.").max(120, "El nombre es demasiado largo (máximo 120)."),
  basePriceMxnCents: z
    .number("El precio no es válido.")
    .int("El precio no es válido.")
    .min(1, "El precio debe ser mayor a 0.")
    .max(100_000_000, "El precio es demasiado alto."),
  categoryId: z.string().uuid("La categoría no es válida.").nullable(),
  status: z.enum(["active", "draft", "archived"], "El estado no es válido."),
  // Category-specific specs (material, brand, ...): short text values, a handful of keys.
  attributes: z
    .record(z.string(), z.string().trim().max(200, "Una característica es demasiado larga (máximo 200)."))
    .superRefine((value, ctx) => {
      const keys = Object.keys(value);
      if (keys.length > 20) {
        ctx.addIssue({ code: "custom", message: "Demasiadas características (máximo 20)." });
      }
      if (keys.some((key) => !/^[\p{L}\p{N}_]{1,40}$/u.test(key))) {
        ctx.addIssue({ code: "custom", message: "Una característica tiene un nombre no válido." });
      }
    }),
});

export const productUpdateSchema = productSchema.omit({ slug: true });

const businessText = {
  name: z.string().trim().min(2, "El nombre del negocio debe tener al menos 2 caracteres.").max(80, "El nombre del negocio es demasiado largo (máximo 80)."),
  description: z.string().trim().max(500, "La descripción es demasiado larga (máximo 500)."),
  logoUrl: z.string().trim().max(500, "La URL del logo es demasiado larga."),
  bannerUrl: z.string().trim().max(500, "La URL del banner es demasiado larga."),
};

export const businessCreateSchema = z.object({
  ownerId: z.string().uuid("El dueño no es válido."),
  slug: slug.max(60, "El slug es demasiado largo (máximo 60)."),
  ...businessText,
});

// Fields only an administrator may change: the public profile line, the location, the kind
// of seller and the verification / official-store marks. (A database trigger also stops a
// seller from changing verified_at, is_official and seller_type.)
export const businessAdminFields = {
  tagline: z.string().trim().max(120, "El lema es demasiado largo (máximo 120)."),
  city: z.string().trim().max(60, "La ciudad es demasiado larga (máximo 60)."),
  state: z.string().trim().max(60, "El estado es demasiado largo (máximo 60)."),
  sellerType: z.enum(["professional", "individual"], "El tipo de vendedor no es válido."),
  verified: z.boolean("El valor de verificación no es válido."),
  isOfficial: z.boolean("El valor de tienda oficial no es válido."),
};

export const businessUpdateSchema = z.object({ ...businessText, isActive: z.boolean(), ...businessAdminFields });
export const myBusinessUpdateSchema = z.object(businessText);

export const promoSchema = z
  .object({
    code: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9_-]{3,30}$/, "El código debe tener de 3 a 30 letras, números, guiones o guiones bajos."),
    discountType: z.enum(["percentage", "fixed"], "El tipo de descuento no es válido."),
    discountValue: z.number("El valor del descuento no es válido."),
    minOrderCents: z.number().int("El pedido mínimo no es válido.").min(0, "El pedido mínimo no puede ser negativo.").max(100_000_000, "El pedido mínimo es demasiado alto."),
    usageLimit: z.number().int("El límite de usos no es válido.").min(1, "El límite de usos debe ser al menos 1.").max(1_000_000, "El límite de usos es demasiado alto.").nullable(),
  })
  .superRefine((value, ctx) => {
    if (value.discountType === "percentage") {
      if (!(value.discountValue > 0 && value.discountValue <= 100)) {
        ctx.addIssue({ code: "custom", path: ["discountValue"], message: "El porcentaje debe estar entre 0 y 100." });
      }
    } else if (!Number.isInteger(value.discountValue) || value.discountValue < 1 || value.discountValue > 10_000_000) {
      ctx.addIssue({ code: "custom", path: ["discountValue"], message: "El monto fijo no es válido." });
    }
  });

/** Parses `input` or throws an Error whose message is the first problem found. */
export function parseOrThrow<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Datos inválidos.");
  }
  return parsed.data;
}

// Seller application, in the three steps of the form. Only the LAST 4 digits of the bank account are
// ever sent or stored: the full number must never reach the server.
export const sellerApplicationStep1 = z.object({
  sellerType: z.enum(["professional", "individual"], "Elige si vendes como particular o como profesional."),
  businessName: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres.").max(80, "El nombre es demasiado largo (máximo 80)."),
  description: z.string().trim().max(500, "La descripción es demasiado larga (máximo 500)."),
  phone: z
    .string()
    .trim()
    .max(30, "El teléfono es demasiado largo (máximo 30).")
    .refine((value) => value === "" || isValidPhone(value), "El teléfono solo puede llevar números (de 10 a 15 dígitos) y los signos + - ( )."),
  country: z.literal("MX", "Por ahora solo se vende desde México."),
  city: z.string().trim().min(2, "Escribe tu ciudad.").max(60, "La ciudad es demasiado larga (máximo 60)."),
  state: z.string().trim().min(2, "Escribe tu estado.").max(60, "El estado es demasiado largo (máximo 60)."),
  requestedSlug: z
    .string()
    .trim()
    .max(60, "La dirección de la tienda es demasiado larga (máximo 60).")
    .refine((value) => value === "" || SLUG_RE.test(value), "Usa solo minúsculas, números y guiones."),
  documentPath: z.string().min(1, "Sube un documento de identificación."),
});

export const sellerApplicationStep2 = z.object({
  legalName: z.string().trim().min(2, "Escribe el nombre o la razón social.").max(120, "El nombre es demasiado largo (máximo 120)."),
  taxId: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-ZÑ&0-9]{12,13}$/, "El RFC debe tener 12 o 13 caracteres."),
  representativeName: z.string().trim().max(120, "El nombre es demasiado largo (máximo 120)."),
  fiscalAddress: z.string().trim().min(5, "Escribe tu domicilio fiscal.").max(250, "El domicilio es demasiado largo (máximo 250)."),
  bankHolder: z.string().trim().min(2, "Escribe el titular de la cuenta.").max(120, "El nombre es demasiado largo (máximo 120)."),
  bankAccountLast4: z.string().regex(/^[0-9]{4}$/, "Escribe solo los últimos 4 dígitos de la cuenta."),
});

export const sellerApplicationStep3 = z.object({
  acceptedTerms: z.literal(true, "Debes aceptar los términos para enviar la solicitud."),
});

export const sellerApplicationSchema = sellerApplicationStep1
  .extend(sellerApplicationStep2.shape)
  .extend(sellerApplicationStep3.shape)
  .refine((v) => v.sellerType !== "professional" || v.representativeName.length >= 2, {
    message: "Escribe el nombre del representante.",
    path: ["representativeName"],
  });
