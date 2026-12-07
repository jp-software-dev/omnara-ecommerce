import { useSyncExternalStore } from "react";
import { create } from "zustand";
import {
  persist,
  createJSONStorage,
  type StateStorage,
} from "zustand/middleware";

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

// Avisa cuando el USUARIO cambia el carrito (agregar, quitar, cantidad, vaciar). Cargar el carrito
// del navegador o cambiar de cuenta no cuenta: la sincronización con la base solo reacciona a esto.
const userChangeListeners = new Set<() => void>();
export function onCartChangedByUser(listener: () => void) {
  userChangeListeners.add(listener);
  return () => void userChangeListeners.delete(listener);
}
const notifyUserChange = () =>
  userChangeListeners.forEach((listener) => listener());

// Cada cuenta tiene su propio carrito: la clave del navegador lleva el id del dueño
// ("guest" = nadie con sesión iniciada).
let cartOwner = "guest";

const ownerStorage: StateStorage = {
  getItem: (name) =>
    typeof window === "undefined"
      ? null
      : localStorage.getItem(`${name}:${cartOwner}`),
  setItem: (name, value) => {
    if (typeof window !== "undefined")
      localStorage.setItem(`${name}:${cartOwner}`, value);
  },
  removeItem: (name) => {
    if (typeof window !== "undefined")
      localStorage.removeItem(`${name}:${cartOwner}`);
  },
};

export const useCartStore = create<CartState>()(
  persist(
    (rawSet) => {
      const set = (
        partial:
          Partial<CartState> | ((state: CartState) => Partial<CartState>),
      ) => {
        rawSet(partial);
        notifyUserChange();
      };
      return {
        items: [],
        addItem: (item, quantity = 1) =>
          set((state) => {
            const existing = state.items.find(
              (i) => i.variantId === item.variantId,
            );
            if (existing) {
              const nextQuantity = Math.min(
                existing.quantity + quantity,
                existing.stockQuantity,
              );
              return {
                items: state.items.map((i) =>
                  i.variantId === item.variantId
                    ? { ...i, quantity: nextQuantity }
                    : i,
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
                      : i,
                  ),
          })),
        clear: () => set({ items: [] }),
        syncWith: (current) =>
          set((state) => {
            const byId = new Map(
              current.map((variant) => [variant.variantId, variant]),
            );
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
      };
    },
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => ownerStorage),
      skipHydration: true,
    },
  ),
);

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
      saved =
        (JSON.parse(raw) as { state?: { items?: CartItem[] } }).state?.items ??
        [];
    }
  } catch {
    saved = [];
  }

  const items = saved;
  // Al iniciar sesión, lo que se agregó como invitado pasa a la cuenta: se fusiona con el carrito
  // guardado en la base (startCartSync) o, sin él, con el de este navegador.
  pendingGuestItems = [];
  if (previous === "guest" && owner !== "guest") {
    pendingGuestItems = useCartStore.getState().items;
    localStorage.removeItem(`${STORAGE_KEY}:guest`);
  }

  useCartStore.setState({ items });
}

let pendingGuestItems: CartItem[] = [];

/** Lo que el invitado agregó antes de iniciar sesión y todavía no se fusiona (se entrega una sola vez). */
export function takePendingGuestItems(): CartItem[] {
  const items = pendingGuestItems;
  pendingGuestItems = [];
  return items;
}

export function useCartHydrated() {
  return useSyncExternalStore(
    (callback) => useCartStore.persist.onFinishHydration(callback),
    () => useCartStore.persist.hasHydrated(),
    () => false,
  );
}

export function cartItemCount(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function cartSubtotalMxnCents(items: CartItem[]) {
  return items.reduce(
    (sum, item) => sum + item.unitPriceMxnCents * item.quantity,
    0,
  );
}
