import { getTranslations } from "next-intl/server";
import { ArrowRight, Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getCachedCategories } from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/server";
import { pickLocale } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LocaleSwitcher } from "@/components/shop/locale-switcher";
import { CartButton } from "@/components/shop/cart-button";
import { AccountMenu } from "@/components/shop/account-menu";
import { NotificationsBell } from "@/components/shop/notifications-bell";
import { SearchBar } from "@/components/shop/search-bar";
import { CurrencySwitcher } from "@/components/shop/currency-switcher";

export async function Header({ locale }: { locale: string }) {
  const t = await getTranslations("common");
  const categories = await getCachedCategories();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const es = locale !== "en";

  const meta = user?.user_metadata as { full_name?: string; name?: string } | undefined;
  const displayName =
    (meta?.full_name ?? meta?.name)?.split(" ")[0] ?? user?.email?.split("@")[0] ?? null;

  const navItems = [
    { href: "/buscar?filtro=ofertas", label: es ? "Ofertas" : "Deals" },
    { href: "/negocios", label: es ? "Tiendas" : "Stores" },
    { href: "/buscar?filtro=usado", label: es ? "Segunda mano" : "Second-hand" },
    { href: "/buscar?filtro=oficial", label: es ? "Tienda oficial" : "Official store" },
  ];

  const navLink =
    "rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      {/* Fila 1 */}
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-6">
        <Sheet>
          <SheetTrigger
            className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "md:hidden")}
            aria-label="Menú"
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader>
              <SheetTitle>{t("brand")}</SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-4">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/categoria/${category.slug}`}
                  className="rounded-md px-2 py-2 text-sm hover:bg-muted"
                >
                  {pickLocale(category.name, locale)}
                </Link>
              ))}
              <Link href="/negocios" className="rounded-md px-2 py-2 text-sm hover:bg-muted">
                {es ? "Negocios" : "Businesses"}
              </Link>
              <Link href="/vender" className="rounded-md px-2 py-2 text-sm hover:bg-muted">
                {es ? "Vender" : "Sell"}
              </Link>
            </nav>
          </SheetContent>
        </Sheet>

        <Link href="/" className="flex items-center gap-1.5 sm:gap-2 text-sm tracking-[0.1em] uppercase sm:text-base sm:tracking-[0.24em]">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground" aria-hidden>
            <ShoppingBag className="size-4" />
          </div>
          <span className="max-[419px]:sr-only">{t("brand")}</span>
        </Link>

        <div className="hidden min-w-0 flex-1 md:block md:max-w-2xl">
          <SearchBar locale={locale} />
        </div>

        <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
          <Button
            variant="ghost"
            size="icon"
            nativeButton={false}
            aria-label={es ? "Buscar" : "Search"}
            className="md:hidden"
            render={
              <Link href="/buscar">
                <Search className="size-5" />
              </Link>
            }
          />
          <CurrencySwitcher />
          <LocaleSwitcher />
          <Button
            variant="ghost"
            size="icon"
            nativeButton={false}
            aria-label={t("wishlist")}
            render={
              <Link href="/cuenta">
                <Heart className="size-5" />
              </Link>
            }
          />
          {user ? <NotificationsBell locale={locale} /> : null}
          <AccountMenu email={user?.email ?? null} name={displayName} locale={locale} />
          <CartButton label={t("cart")} userId={user?.id ?? null} />
        </div>
      </div>

      {/* Fila 2: navegación (solo escritorio) */}
      <nav className="hidden border-t md:block">
        <div className="mx-auto flex h-11 max-w-7xl items-center gap-1 px-4">
          <Link
            href="/buscar"
            className="mr-2 inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-semibold hover:bg-muted"
          >
            <Menu className="size-4" />
            {es ? "Todas las categorías" : "All categories"}
          </Link>
          {navItems.map((item) => (
            <Link key={item.label} href={item.href} className={navLink}>
              {item.label}
            </Link>
          ))}
          <Link
            href="/vender"
            className="ml-auto inline-flex items-center gap-1 text-sm font-medium text-link hover:underline"
          >
            {es ? "Vender en" : "Sell on"} {t("brand")}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </nav>
    </header>
  );
}