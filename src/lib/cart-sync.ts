import { mergeCartLines, type CartLine } from "@/lib/cart-merge";
import { getCartItemsByVariant } from "@/app/[locale]/(shop)/carrito/actions";
import {
  onCartChangedByUser,
  takePendingGuestItems,
  useCartStore,
  type CartItem,
} from "@/stores/cart-store";

const SAVE_DELAY_MS = 600;

// Marks a change that has not reached the database yet. If the page reloads before it is sent, the
// next sync starts from this browser's cart instead of overwriting it with the older saved one.
const pendingKey = (userId: string) => `omnara-cart-pending:${userId}`;
const markPending = (userId: string, pending: boolean) => {
  try {
    if (pending) localStorage.setItem(pendingKey(userId), "1");
    else localStorage.removeItem(pendingKey(userId));
  } catch {
    // no storage: nothing to remember
  }
};
const hasPending = (userId: string) => {
  try {
    return localStorage.getItem(pendingKey(userId)) === "1";
  } catch {
    return false;
  }
};

const toLine = (item: CartItem): CartLine => ({
  variantId: item.variantId,
  quantity: item.quantity,
  stockQuantity: item.stockQuantity,
});

/**
 * Keeps the signed-in cart in the database (carts / cart_items, owner-only row level security).
 *
 * 1. Reads the saved cart. If there is none yet, this browser's cart of the account is the base.
 * 2. Adds what the user put in the cart as a guest before signing in (quantities add up, never above
 *    the stock) and shows the result.
 * 3. Only then starts saving every change, so an empty cart that has not synced yet never erases the
 *    saved one. Emptying the cart (for instance after paying) saves an empty cart.
 *
 * Returns the function that stops it (on sign-out or when the user changes). Calling it again for the
 * same user shares the one running sync.
 */
function runCartSync(userId: string, locale: string): () => void {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  // La librería de Supabase pesa mucho y sin sesión no se usa: se descarga aquí. Lo demás del
  // arranque (escuchar los cambios del carrito) sigue siendo inmediato.
  const client = import("@/lib/supabase/client").then((module) => module.createClient());

  // One save at a time: two requests in flight could finish out of order and bring back a line the
  // user just removed. A change that arrives meanwhile is picked up by one more round.
  let saving = false;
  let dirty = false;
  const save = async () => {
    if (saving) {
      dirty = true;
      return;
    }
    saving = true;
    try {
      do {
        dirty = false;
        // Se leen antes de esperar: al cerrar sesión el carrito cambia de dueño enseguida.
        const lines = useCartStore.getState().items.map((item) => ({
          variant_id: item.variantId,
          quantity: item.quantity,
        }));
        const supabase = await client;
        const { error } = await supabase.rpc("save_my_cart", {
          p_items: lines,
        });
        if (!error && !dirty) markPending(userId, false);
      } while (dirty);
    } finally {
      saving = false;
    }
  };

  // Listen from the start. Until the first sync ends, a change made by the user (for instance
  // removing a line right after the page loads) only counts as "touched": the sync must respect it
  // instead of replacing it with an older picture of the cart.
  let ready = false;
  let touched = false;
  let unsubscribe: (() => void) | undefined;

  (async () => {
    unsubscribe = onCartChangedByUser(() => {
      markPending(userId, true);
      if (!ready) {
        touched = true;
        return;
      }
      clearTimeout(timer);
      timer = setTimeout(() => void save(), SAVE_DELAY_MS);
    });

    const guest = takePendingGuestItems();
    // Read before any wait: a save that finishes in the meantime clears the mark.
    const unsent = hasPending(userId);
    const supabase = await client;
    const { data } = await supabase
      .from("carts")
      .select("cart_items(variant_id, quantity)")
      .eq("user_id", userId)
      .maybeSingle();
    if (stopped) return;

    const saved = data?.cart_items ?? [];
    const known = new Map(
      [...useCartStore.getState().items, ...guest].map((item) => [
        item.variantId,
        item,
      ]),
    );

    // Saved variants this browser has never seen come with their details from the catalog.
    const unknown = saved
      .map((row) => row.variant_id)
      .filter((id) => !known.has(id));
    const fetched = unknown.length
      ? await getCartItemsByVariant(unknown, locale)
      : [];
    if (stopped) return;
    for (const item of fetched)
      known.set(item.variantId, { ...item, quantity: 1 });

    // The cart of this browser as it is NOW (after the waits above).
    const local = useCartStore.getState().items;
    for (const item of local) known.set(item.variantId, item);
    const stockOf = (variantId: string) =>
      known.get(variantId)?.stockQuantity ?? 0;
    const base: CartLine[] =
      saved.length && !unsent && !touched
        ? saved.map((row) => ({
            variantId: row.variant_id,
            quantity: row.quantity,
            stockQuantity: stockOf(row.variant_id),
          }))
        : local.map(toLine);
    const merged = mergeCartLines(base, guest.map(toLine));

    const items: CartItem[] = merged.flatMap((line) => {
      const item = known.get(line.variantId);
      return item
        ? [
            {
              ...item,
              quantity: line.quantity,
              stockQuantity: line.stockQuantity,
            },
          ]
        : [];
    });
    useCartStore.setState({ items });
    ready = true;
    await save();
  })().catch(() => {
    // Without a connection the cart keeps working from this browser's storage.
  });

  return () => {
    stopped = true;
    // A change still waiting for its turn is saved now, before the cart belongs to someone else.
    if (timer) {
      clearTimeout(timer);
      void save();
    }
    unsubscribe?.();
  };
}

// The header can render the cart button more than once (desktop and mobile). Only one sync runs per
// user: a second one would fetch later and overwrite what the user has already changed.
let active: { userId: string; users: number; stop: () => void } | null = null;

export function startCartSync(userId: string, locale: string): () => void {
  if (active && active.userId === userId) {
    active.users += 1;
  } else {
    active?.stop();
    active = { userId, users: 1, stop: runCartSync(userId, locale) };
  }
  const mine = active;
  return () => {
    mine.users -= 1;
    if (mine.users <= 0) {
      mine.stop();
      if (active === mine) active = null;
    }
  };
}
