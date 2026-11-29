"use client";

import { usePathname } from "next/navigation";
import {
  BarChart3,
  Boxes,
  CalendarClock,
  CircleHelp,
  ClipboardList,
  Gauge,
  LayoutDashboard,
  Mail,
  MessageSquareWarning,
  Package,
  ScrollText,
  Send,
  ShieldCheck,
  Store,
  Tag,
  Truck,
  Undo2,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const ICONS = {
  overview: LayoutDashboard,
  products: Package,
  inventory: Boxes,
  orders: ClipboardList,
  returns: Undo2,
  questions: CircleHelp,
  analytics: BarChart3,
  fulfillment: Gauge,
  payouts: Wallet,
  business: Store,
  messages: Mail,
  promos: Tag,
  users: Users,
  businesses: Store,
  reviews: MessageSquareWarning,
  shipments: Truck,
  calendar: CalendarClock,
  emails: Send,
  audit: ScrollText,
  privacy: ShieldCheck,
  applications: UserCheck,
} as const;

export type AdminNavItem = { href: string; label: string; icon: keyof typeof ICONS };
export type AdminNavSection = { title: string; items: AdminNavItem[] };

export function AdminNav({ sections }: { sections: AdminNavSection[] }) {
  // El pathname trae el idioma (/es/admin/...): se quita para comparar.
  const pathname = usePathname().replace(/^\/(es|en)(?=\/|$)/, "");

  return (
    <nav className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:gap-6 md:overflow-visible md:pb-0">
      {sections.map((section) => (
        <div key={section.title} className="flex gap-2 md:flex-col md:gap-1">
          <p className="hidden px-4 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase md:block">
            {section.title}
          </p>
          {section.items.map(({ href, label, icon }) => {
            const Icon = ICONS[icon];
            const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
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
        </div>
      ))}
    </nav>
  );
}