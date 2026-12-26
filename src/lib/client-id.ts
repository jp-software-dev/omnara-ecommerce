import "server-only";
import { createHash } from "node:crypto";

/**
 * Identifica al visitante para los límites de peticiones sin guardar su IP. En Vercel la
 * primera dirección de `x-forwarded-for` la pone la plataforma, no el visitante.
 */
export function clientId(headers: Pick<Headers, "get">): string {
  const ip = headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  return createHash("sha256").update(ip).digest("hex");
}
