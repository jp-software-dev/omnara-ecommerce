"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { useWishlistStore } from "@/stores/wishlist-store";
import { cn } from "@/lib/utils";

export function WishlistButton({
  productId,
  locale,
  className,
  variant = "icon",
}: {
  productId: string;
  locale: string;
  className?: string;
  /** "icon" = círculo con corazón (tarjetas); "button" = botón con texto "Guardar". */
  variant?: "icon" | "button";
}) {
  const router = useRouter();
  const en = locale === "en";
  const [loading, setLoading] = useState(false);
  const [pop, setPop] = useState(false);
  // One shared load for every heart on the page (see wishlist-store).
  const isFavorite = useWishlistStore((state) => state.ids.includes(productId));

  useEffect(() => {
    void useWishlistStore.getState().load();
  }, []);

  async function toggle(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (loading) return;

    setLoading(true);
    // Loaded only when someone presses a heart, not with the first JavaScript of the page.
    const { createClient } = await import("@/lib/supabase/client");
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      toast(
        en
          ? "Sign in to save items to your wishlist."
          : "Inicia sesión para guardar tus favoritos."
      );
      router.push("/login");
      return;
    }

    // El corazón cambia al instante; si la base rechaza el cambio, se revierte.
    const next = !isFavorite;
    useWishlistStore.getState().setFavorite(productId, next);
    if (next) {
      setPop(true);
      setTimeout(() => setPop(false), 280);
    }
    const { error } = next
      ? await supabase.from("wishlists").insert({ product_id: productId, user_id: user.id })
      : await supabase.from("wishlists").delete().eq("product_id", productId).eq("user_id", user.id);
    // 23505: ya estaba guardado, así que el corazón lleno es correcto.
    if (error && error.code !== "23505") {
      useWishlistStore.getState().setFavorite(productId, !next);
      toast.error(en ? "Couldn't update your wishlist." : "No se pudo actualizar tus favoritos.");
    }
    setLoading(false);
  }

  const label = isFavorite
    ? en
      ? "Remove from wishlist"
      : "Quitar de favoritos"
    : en
      ? "Add to wishlist"
      : "Agregar a favoritos";

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-busy={loading}
        // the visible text ("Guardar"/"Saved") is the accessible name; a different aria-label would not match it
        aria-pressed={isFavorite}
        className={cn(
          "inline-flex h-12 items-center justify-center gap-2 rounded-lg border bg-card px-5 text-sm font-semibold text-brand-strong transition-colors hover:bg-muted disabled:opacity-60",
          className
        )}
      >
        <Heart
          className={cn(
            "size-4 transition-colors",
            isFavorite && "fill-red-500 text-red-500",
            pop && "animate-heart-pop"
          )}
        />
        {isFavorite ? (en ? "Saved" : "Guardado") : en ? "Save" : "Guardar"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-busy={loading}
      aria-label={label}
      aria-pressed={isFavorite}
      className={cn(
        "flex size-9 items-center justify-center rounded-full bg-background/80 backdrop-blur transition-colors hover:bg-background disabled:opacity-60",
        className
      )}
    >
      <Heart
        className={cn(
          "size-4.5 text-foreground transition-colors",
          isFavorite && "fill-red-500 text-red-500",
          pop && "animate-heart-pop"
        )}
      />
    </button>
  );
}