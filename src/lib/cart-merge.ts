/** A cart line reduced to what is saved in the database. */
export type CartLine = { variantId: string; quantity: number; stockQuantity: number };

/**
 * Merges two carts by adding the quantities of the same variant, never above its stock (the largest
 * stock known for the variant wins, because one side may be older). Lines without stock are dropped.
 * Order: the lines of `base` first, then the new ones of `extra`.
 */
export function mergeCartLines(base: CartLine[], extra: CartLine[]): CartLine[] {
  const merged = new Map<string, CartLine>();
  for (const line of [...base, ...extra]) {
    if (line.quantity < 1) continue;
    const existing = merged.get(line.variantId);
    if (!existing) {
      merged.set(line.variantId, { ...line });
    } else {
      existing.stockQuantity = Math.max(existing.stockQuantity, line.stockQuantity);
      existing.quantity += line.quantity;
    }
  }
  return [...merged.values()]
    .filter((line) => line.stockQuantity >= 1)
    .map((line) => ({ ...line, quantity: Math.min(line.quantity, line.stockQuantity) }));
}
