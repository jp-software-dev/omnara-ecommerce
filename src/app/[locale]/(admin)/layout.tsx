import { ShoppingBag } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCachedBusinessByOwnerId } from "@/lib/supabase/queries";
import { requireRole } from "@/lib/supabase/auth-helpers";
import { AccountMenu } from "@/components/shop/account-menu";
import {
  AdminNav,
  type AdminNavItem,
  type AdminNavSection,
} from "@/components/admin/admin-nav";

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const es = locale !== "en";
  const L = (esText: string, enText: string) => (es ? esText : enText);
  const { role } = await requireRole(["admin", "vendor"], locale);

  const t = await getTranslations("common");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const business = role === "vendor" && user ? await getCachedBusinessByOwnerId(user.id) : null;

  const meta = user?.user_metadata as { full_name?: string; name?: string } | undefined;
  const displayName =
    (meta?.full_name ?? meta?.name)?.split(" ")[0] ?? user?.email?.split("@")[0] ?? null;

  const operation: AdminNavItem[] = [
    { href: "/admin", label: L("Resumen", "Overview"), icon: "overview" },
    { href: "/admin/productos", label: L("Productos", "Products"), icon: "products" },
    { href: "/admin/inventario", label: L("Inventario", "Inventory"), icon: "inventory" },
    { href: "/admin/pedidos", label: L("Pedidos", "Orders"), icon: "orders" },
    { href: "/admin/devoluciones", label: L("Devoluciones", "Returns"), icon: "returns" },
    { href: "/admin/preguntas", label: L("Preguntas", "Questions"), icon: "questions" },
    { href: "/admin/cumplimiento", label: L("Cumplimiento", "Fulfillment"), icon: "fulfillment" },
    { href: "/admin/pagos", label: L("Pagos", "Payouts"), icon: "payouts" },
    { href: "/admin/analitica", label: L("Analítica", "Analytics"), icon: "analytics" },
    ...(role === "vendor"
      ? [
          { href: "/admin/promociones", label: L("Cupones", "Coupons"), icon: "promos" } as AdminNavItem,
          { href: "/admin/mi-negocio", label: L("Mi negocio", "My business"), icon: "business" } as AdminNavItem,
        ]
      : []),
  ];

  const platform: AdminNavItem[] =
    role === "admin"
      ? [
          { href: "/admin/usuarios", label: L("Usuarios", "Users"), icon: "users" },
          { href: "/admin/negocios", label: L("Negocios", "Businesses"), icon: "businesses" },
          { href: "/admin/solicitudes", label: L("Solicitudes", "Applications"), icon: "applications" },
          { href: "/admin/resenas", label: L("Reseñas", "Reviews"), icon: "reviews" },
          { href: "/admin/mensajes", label: L("Mensajes", "Messages"), icon: "messages" },
          { href: "/admin/promociones", label: L("Promociones", "Promo codes"), icon: "promos" },
          { href: "/admin/envios", label: L("Envíos", "Shipments"), icon: "shipments" },
          { href: "/admin/calendario", label: L("Calendario de entregas", "Delivery calendar"), icon: "calendar" },
          { href: "/admin/correos", label: L("Correos", "Emails"), icon: "emails" },
          { href: "/admin/bitacora", label: L("Bitácora", "Audit log"), icon: "audit" },
          { href: "/admin/privacidad", label: L("Solicitudes de datos", "Data requests"), icon: "privacy" },
        ]
      : [];

  const sections: AdminNavSection[] = [
    {
      title: role === "admin" ? L("Control y operación", "Control & operations") : L("Mi negocio", "My business"),
      items: operation,
    },
    ...(platform.length > 0 ? [{ title: L("Plataforma", "Platform"), items: platform }] : []),
  ];

  const badge = role === "admin" ? L("Administración", "Administration") : "Seller Hub";
  const context =
    role === "admin"
      ? L("Operación del marketplace", "Marketplace operations")
      : (business?.name ?? L("Panel de vendedor", "Vendor panel"));

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="flex h-16 items-center gap-3 px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShoppingBag className="size-4" />
            </div>
            {t("brand")}
          </Link>
          <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">{badge}</span>
          <span className="hidden truncate text-sm text-muted-foreground md:inline">{context}</span>

          <div className="ml-auto flex items-center gap-1 sm:gap-3">
            {business ? (
              <Link
                href={`/negocio/${business.slug}`}
                className="hidden text-sm font-medium text-brand-strong hover:underline sm:inline"
              >
                {L("Ver tienda", "View store")} ↗
              </Link>
            ) : (
              <Link
                href="/"
                className="hidden text-sm font-medium text-brand-strong hover:underline sm:inline"
              >
                {L("Ver sitio", "View site")} ↗
              </Link>
            )}
            <Link
              href="/ayuda"
              className="hidden text-sm text-muted-foreground hover:text-foreground sm:inline"
            >
              {L("Ayuda", "Help")}
            </Link>
            <AccountMenu email={user?.email ?? null} name={displayName} locale={locale} />
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <aside className="border-b p-3 md:w-64 md:shrink-0 md:border-r md:border-b-0 md:p-4">
          <div className="md:sticky md:top-20">
            <AdminNav sections={sections} />
            <p className="mt-8 hidden px-4 text-xs text-muted-foreground md:block">
              {L("Rol", "Role")}: {role === "admin" ? L("Administrador", "Administrator") : L("Vendedor", "Vendor")}
            </p>
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}