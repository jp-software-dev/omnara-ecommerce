"use client";

import { usePathname } from "next/navigation";
import { Heart, LayoutDashboard, MapPin, Package, ShieldCheck, Undo2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function AccountNav({ locale }: { locale: string }) {
  const es = locale !== "en";
  // El pathname trae el idioma (/es/cuenta/...): se quita para comparar.
  const pathname = usePathname().replace(/^\/(es|en)(?=\/|$)/, "");

  const items = [
    { href: "/cuenta", icon: LayoutDashboard, label: es ? "Resumen" : "Overview", exact: true },
    { href: "/cuenta/pedidos", icon: Package, label: es ? "Mis pedidos" : "My orders" },
    { href: "/cuenta/devoluciones", icon: Undo2, label: es ? "Mis devoluciones" : "My returns" },
    { href: "/cuenta/direcciones", icon: MapPin, label: es ? "Mis direcciones" : "My addresses" },
    {
      href: "/cuenta/privacidad",
      icon: ShieldCheck,
      label: es ? "Privacidad y mis datos" : "Privacy & my data",
    },
  ] as const;

  return (
    <nav
      aria-label={es ? "Mi cuenta" : "My account"}
      className="flex gap-2 overflow-x-auto pb-1 lg:sticky lg:top-32 lg:w-64 lg:shrink-0 lg:flex-col lg:gap-1 lg:self-start lg:overflow-visible lg:pb-0"
    >
      <p className="hidden px-4 pb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase lg:block">
        {es ? "Mi cuenta" : "My account"}
      </p>
      {items.map(({ href, icon: Icon, label, ...rest }) => {
        const exact = "exact" in rest && rest.exact;
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
      <Link
        href="/cuenta#favoritos"
        className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <Heart className="size-4" />
        {es ? "Favoritos" : "Wishlist"}
      </Link>
    </nav>
  );
}