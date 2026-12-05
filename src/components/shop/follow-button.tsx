"use client";

import { useState, useTransition } from "react";
import { Check, Plus } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useRouter } from "@/i18n/navigation";
import { toggleFollow } from "@/app/actions/follow";

export function FollowButton({
  businessId,
  initialFollowing,
  signedIn,
  locale,
}: {
  businessId: string;
  initialFollowing: boolean;
  signedIn: boolean;
  locale: string;
}) {
  const en = locale === "en";
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!signedIn) {
      toast(en ? "Sign in to follow stores." : "Inicia sesión para seguir tiendas.");
      router.push("/login");
      return;
    }

    const next = !following;
    setFollowing(next); // se muestra al instante; si falla, se revierte
    startTransition(async () => {
      try {
        await toggleFollow(businessId, next);
        router.refresh();
      } catch (error) {
        setFollowing(!next);
        toast.error(error instanceof Error ? error.message : "Error");
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-pressed={following}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors disabled:opacity-60",
        following
          ? "border bg-card text-brand-strong hover:bg-muted"
          : "bg-primary text-primary-foreground hover:opacity-90"
      )}
    >
      {following ? <Check className="size-4" /> : <Plus className="size-4" />}
      {following ? (en ? "Following" : "Siguiendo") : en ? "Follow store" : "Seguir tienda"}
    </button>
  );
}