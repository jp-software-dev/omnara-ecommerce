/** La cuenta tiene un segundo factor y esta sesión todavía no lo usó. */
export function needsSecondFactor(
  level: { currentLevel: string | null; nextLevel: string | null } | null
): boolean {
  return level?.nextLevel === "aal2" && level.currentLevel !== "aal2";
}
