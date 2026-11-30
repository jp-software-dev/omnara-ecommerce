"use client";

import { useState } from "react";
import { LogOut, User, UserRound } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/app/actions/auth";
import { useWishlistStore } from "@/stores/wishlist-store";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AccountMenu({
  email,
  name,
  locale,
}: {
  email: string | null;
  name?: string | null;
  locale: string;
}) {
  const es = locale !== "en";
  const [signingOut, setSigningOut] = useState(false);

  if (!email) {
    return (
      <Link
        href="/login"
        aria-label={es ? "Iniciar sesión" : "Sign in"}
        className={cn(buttonVariants({ variant: "ghost" }), "gap-2")}
      >
        <User className="size-5" />
        <span className="hidden text-sm font-medium lg:inline">
          {es ? "Iniciar sesión" : "Sign in"}
        </span>
      </Link>
    );
  }

  async function handleSignOut() {
    setSigningOut(true);
    useWishlistStore.getState().reset();
    // La sesión se cierra en el servidor, que también redirige al inicio.
    await signOutAction(locale);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(buttonVariants({ variant: "ghost" }), "gap-2")}
        // the name must contain the visible text ("Hola, Ana") so voice-control users can say it
        aria-label={name ? `${es ? "Hola" : "Hi"}, ${name} (${es ? "cuenta" : "account"})` : es ? "Cuenta" : "Account"}
      >
        <UserRound className="size-5" />
        {name ? (
          <span className="hidden text-sm font-medium lg:inline">
            {es ? "Hola" : "Hi"}, {name}
          </span>
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <div className="max-w-48 truncate px-2 py-1.5 text-xs text-muted-foreground">
          {email}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          render={<Link href="/cuenta">{es ? "Mi cuenta" : "My account"}</Link>}
        />
        <DropdownMenuItem onClick={handleSignOut} disabled={signingOut} variant="destructive">
          <LogOut />
          {signingOut
            ? es
              ? "Cerrando sesión…"
              : "Signing out…"
            : es
              ? "Cerrar sesión"
              : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}