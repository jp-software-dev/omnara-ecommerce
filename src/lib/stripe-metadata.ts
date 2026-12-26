import { z } from "zod";

const cents = z.coerce.number().int().min(0);

const cartItem = z.object({ v: z.uuid(), q: z.number().int().min(1).max(100_000), p: z.number().int().min(0) });

const shipTo = z.object({
  n: z.string().nullish(),
  l1: z.string().min(1),
  l2: z.string().nullish(),
  c: z.string().min(1),
  s: z.string().nullish(),
  p: z.string().nullish(),
  k: z.string().nullish(),
});

function json(raw: unknown) {
  try {
    return typeof raw === "string" ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

const metadataSchema = z
  .object({
  user_id: z.uuid().or(z.literal("")).default(""),
  shipping_cents: cents.default(0),
  discount_cents: cents.default(0),
  promo_code: z.string().max(64).default(""),
  checkout_id: z.uuid().optional(),
  // Sesiones creadas antes de guardar la cotización en la base.
  cart_items: z.preprocess(json, z.array(cartItem).min(1).optional()),
})
  .refine((data) => data.checkout_id || data.cart_items);

/** Los metadatos de la sesión de pago, o `null` si no tienen la forma esperada. */
export function parseSessionMetadata(metadata: unknown) {
  const parsed = metadataSchema.safeParse(metadata ?? {});
  return parsed.success ? parsed.data : null;
}

/** La dirección guardada elegida al pagar. Si no se entiende, no hay dirección; nunca falla. */
export function parseShipTo(raw: string | undefined) {
  const parsed = shipTo.safeParse(json(raw));
  if (!parsed.success) return null;
  const a = parsed.data;
  return {
    name: a.n || null,
    address: {
      line1: a.l1,
      line2: a.l2 || null,
      city: a.c,
      state: a.s || null,
      postal_code: a.p || null,
      country: a.k || null,
    },
  };
}
