"use client";

import { useEffect, useRef, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cartItemCount, switchCartOwner, useCartStore } from "@/stores/cart-store";

export function CartButton({ label, userId }: { label: string; userId: string | null }) {
  const items = useCartStore((state) => state.items);
  const count = cartItemCount(items);
  const [bump, setBump] = useState(false);
  const prevCount = useRef(count);

  // El carrito es de cada cuenta: al cambiar de usuario (o cerrar sesión) cambia de carrito.
  useEffect(() => {
    try {
      // Clave anterior, compartida por todos los usuarios del navegador.
      localStorage.removeItem("omnara-cart");
    } catch {
      // sin acceso al almacenamiento: no hay nada que limpiar
    }
    switchCartOwner(userId ?? "guest");
  }, [userId]);

  useEffect(() => {
    if (count !== prevCount.current) {
      setBump(true);
      const timeout = setTimeout(() => setBump(false), 320);
      prevCount.current = count;
      return () => clearTimeout(timeout);
    }
  }, [count]);

  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative"
      nativeButton={false}
      aria-label={label}
      render={
        <Link href="/carrito">
          <ShoppingBag className="size-5" />
          {count > 0 ? (
            <Badge
              className={`absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-soft px-1 text-[10px] font-semibold text-brand-strong ${bump ? "animate-bump" : ""}`}
            >
              {count > 9 ? "9+" : count}
            </Badge>
          ) : null}
        </Link>
      }
    />
  );
}