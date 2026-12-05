"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function toggleFollow(businessId: string, follow: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Inicia sesión para seguir tiendas.");

  if (follow) {
    const { error } = await supabase
      .from("business_follows")
      .insert({ user_id: user.id, business_id: businessId });
    // 23505 = ya la seguía: no es un error para quien presiona el botón
    if (error && error.code !== "23505") throw new Error("No se pudo seguir la tienda.");
  } else {
    const { error } = await supabase
      .from("business_follows")
      .delete()
      .eq("user_id", user.id)
      .eq("business_id", businessId);
    if (error) throw new Error("No se pudo dejar de seguir la tienda.");
  }

  revalidatePath("/[locale]/negocio/[slug]", "page");
}