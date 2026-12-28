import { cache } from "react";
import { createClient } from "./server";

// El encabezado, la página y sus bloques preguntan por la sesión en la misma petición:
// con cache() de React se consulta una sola vez.
export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});
