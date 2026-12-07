"use server";

import type { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { sellerApplicationSchema } from "@/lib/validation";

export async function submitSellerApplication(input: z.input<typeof sellerApplicationSchema>) {
  const parsed = sellerApplicationSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Datos inválidos.");
  }
  const data = parsed.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Debes iniciar sesión.");

  // The document must be in the applicant's own folder (the database enforces it too).
  if (!data.documentPath.startsWith(`${user.id}/`)) {
    throw new Error("El documento no es válido.");
  }

  const { error } = await supabase.from("seller_applications").insert({
    user_id: user.id,
    business_name: data.businessName,
    description: data.description || null,
    phone: data.phone || null,
    document_path: data.documentPath,
    seller_type: data.sellerType,
    country: data.country,
    city: data.city,
    state: data.state,
    requested_slug: data.requestedSlug || null,
    legal_name: data.legalName,
    tax_id: data.taxId,
    representative_name: data.representativeName || null,
    fiscal_address: data.fiscalAddress,
    bank_holder: data.bankHolder,
    // only the last 4 digits are ever stored
    bank_account_last4: data.bankAccountLast4,
    accepted_terms_at: new Date().toISOString(),
    submitted_at: new Date().toISOString(),
  });

  if (error) {
    // 23505 = unique violation: there is already an open application.
    if (error.code === "23505") throw new Error("Ya tienes una solicitud en revisión.");
    // 42501 = RLS: only plain customers can apply.
    if (error.code === "42501") throw new Error("Tu cuenta ya no puede enviar solicitudes.");
    throw error;
  }
  revalidatePath("/[locale]/(shop)/vender", "page");
}
