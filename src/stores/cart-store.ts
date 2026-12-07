import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist, createJSONStorage, type StateStorage } from "zustand/middleware";

export type CartItem = {
  variantId: string;
  productSlug: string;
  name: string;
  image: string | null;
  size: string | null;
  color: string | null;
  unitPriceMxnCents: number;
  /** El vendedor (null: lo vende Omnara). Los carritos viejos no lo traen y cuentan como Omnara. */
  vendorId?: string | null;
  quantity: number;
  stockQuantity: number;
  /** Quién vende el producto; sirve para agrupar el carrito por tienda. */
  sellerName?: string;
  sellerSlug?: string | null;
  /** Ej. "Profesional · Datos verificados". */
  sellerLabel?: string;
  /** "new" o "used". */
  condition?: string;
};

/** Cómo está hoy una variante en la tienda (lo usa `syncWith`). */
export type CurrentVariant = {
  variantId: string;
  priceMxnCents: number;
  stockQuantity: number;
  available: boolean;
};

type CartState = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clear: () => void;
  /** Pone las líneas guardadas al día con la tienda: precio nuevo, menos stock o la línea se quita. */
  syncWith: (current: CurrentVariant[]) => void;
};

const STORAGE_KEY = "omnara-cart";

// Cada cuenta tiene su propio carrito: la clave del navegador lleva el id del dueño
// ("guest" = nadie con sesión iniciada).
let cartOwner = "guest";

const ownerStorage: StateStorage = {
  getItem: (name) =>
    typeof window === "undefined" ? null : localStorage.getItem(`${name}:${cartOwner}`),
  setItem: (name, value) => {
    if (typeof window !== "undefined") localStorage.setItem(`${name}:${cartOwner}`, value);
  },
  removeItem: (name) => {
    if (typeof window !== "undefined") localStorage.removeItem(`${name}:${cartOwner}`);
  },
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantId === item.variantId);
          if (existing) {
            const nextQuantity = Math.min(
              existing.quantity + quantity,
              existing.stockQuantity
            );
            return {
              items: state.items.map((i) =>
                i.variantId === item.variantId ? { ...i, quantity: nextQuantity } : i
              ),
            };
          }
          return {
            items: [
              ...state.items,
              { ...item, quantity: Math.min(quantity, item.stockQuantity) },
            ],
          };
        }),
      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        })),
      updateQuantity: (variantId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.variantId !== variantId)
              : state.items.map((i) =>
                  i.variantId === variantId
                    ? { ...i, quantity: Math.min(quantity, i.stockQuantity) }
                    : i
                ),
        })),
      clear: () => set({ items: [] }),
      syncWith: (current) =>
        set((state) => {
          const byId = new Map(current.map((variant) => [variant.variantId, variant]));
          return {
            items: state.items.flatMap((item) => {
              const now = byId.get(item.variantId);
              if (!now || !now.available || now.stockQuantity < 1) return [];
              return [
                {
                  ...item,
                  unitPriceMxnCents: now.priceMxnCents,
                  stockQuantity: now.stockQuantity,
                  quantity: Math.min(item.quantity, now.stockQuantity),
                },
              ];
            }),
          };
        }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => ownerStorage),
      skipHydration: true,
    }
  )
);

function mergeItems(base: CartItem[], extra: CartItem[]) {
  const map = new Map(base.map((item) => [item.variantId, { ...item }]));
  for (const item of extra) {
    const existing = map.get(item.variantId);
    if (existing) {
      existing.quantity = Math.min(existing.quantity + item.quantity, existing.stockQuantity);
    } else {
      map.set(item.variantId, { ...item });
    }
  }
  return [...map.values()];
}

/**
 * Cambia el carrito al de otra cuenta (o al de invitado). Lo llama el botón del carrito
 * del encabezado cada vez que cambia el usuario con sesión.
 */
export function switchCartOwner(owner: string) {
  if (typeof window === "undefined" || owner === cartOwner) return;

  const previous = cartOwner;
  cartOwner = owner;

  let saved: CartItem[] = [];
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}:${owner}`);
    if (raw) {
      saved = (JSON.parse(raw) as { state?: { items?: CartItem[] } }).state?.items ?? [];
    }
  } catch {
    saved = [];
  }

  let items = saved;
  // Al iniciar sesión, lo que se agregó como invitado pasa a la cuenta.
  if (previous === "guest" && owner !== "guest") {
    items = mergeItems(saved, useCartStore.getState().items);
    localStorage.removeItem(`${STORAGE_KEY}:guest`);
  }

  useCartStore.setState({ items });
}

export function useCartHydrated() {
  return useSyncExternalStore(
    (callback) => useCartStore.persist.onFinishHydration(callback),
    () => useCartStore.persist.hasHydrated(),
    () => false
  );
}

export function cartItemCount(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function cartSubtotalMxnCents(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.unitPriceMxnCents * item.quantity, 0);
}