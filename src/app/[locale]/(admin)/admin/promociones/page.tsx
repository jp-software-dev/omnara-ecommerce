import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { getPromoCodes, getStoreCoupons } from "@/lib/supabase/admin-queries";
import { requireRole } from "@/lib/supabase/auth-helpers";
import { formatPrice } from "@/lib/format";
import { CouponToggle } from "./coupon-toggle";
import { PromoCodeForm } from "./promo-code-form";

export default async function AdminPromoCodesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const { role } = await requireRole(["admin", "vendor"], locale);
  const isAdmin = role === "admin";

  const [promoCodes, storeCoupons] = await Promise.all([
    isAdmin ? getPromoCodes() : Promise.resolve([]),
    getStoreCoupons(),
  ]);

  const t = {
    title: isAdmin ? (locale === "en" ? "Promo codes" : "Códigos promocionales") : locale === "en" ? "Store coupons" : "Cupones de mi tienda",
    couponsTitle: locale === "en" ? "Store coupons" : "Cupones de tienda",
    couponsHint: locale === "en" ? "A store coupon only discounts the part of the order that belongs to that store." : "Un cupón de tienda solo descuenta la parte del pedido que es de esa tienda.",
    store: locale === "en" ? "Store" : "Tienda",
    action: locale === "en" ? "Action" : "Acción",
    emptyCoupons: locale === "en" ? "No store coupons yet." : "Todavía no hay cupones de tienda.",
    code: locale === "en" ? "Code" : "Código",
    discount: locale === "en" ? "Discount" : "Descuento",
    minOrder: locale === "en" ? "Min. order" : "Pedido mínimo",
    used: locale === "en" ? "Used" : "Usos",
    status: locale === "en" ? "Status" : "Estado",
    active: locale === "en" ? "Active" : "Activo",
    inactive: locale === "en" ? "Inactive" : "Inactivo",
    empty: locale === "en" ? "No promo codes yet." : "Todavía no hay códigos.",
  };

  return (
    <main className="flex-1 p-6 md:p-10">
      <div>
        <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">{isAdmin ? (locale === "en" ? "Platform" : "Plataforma") : "Seller Hub"}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t.title}</h1>
      </div>

      {isAdmin ? (
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        {promoCodes.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t.empty}</p>
        ) : (
          <div className="overflow-hidden rounded-2xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.code}</TableHead>
                  <TableHead>{t.discount}</TableHead>
                  <TableHead>{t.minOrder}</TableHead>
                  <TableHead>{t.used}</TableHead>
                  <TableHead>{t.status}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {promoCodes.map((promo) => (
                  <TableRow key={promo.id}>
                    <TableCell className="font-mono font-medium">{promo.code}</TableCell>
                    <TableCell>
                      {promo.discount_type === "percentage"
                        ? `${promo.discount_value}%`
                        : formatPrice(promo.discount_value, "MXN", locale)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatPrice(promo.min_order_cents, "MXN", locale)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {promo.times_used}
                      {promo.usage_limit ? ` / ${promo.usage_limit}` : ""}
                    </TableCell>
                    <TableCell>
                      <Badge variant={promo.is_active ? "default" : "secondary"}>
                        {promo.is_active ? t.active : t.inactive}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        <PromoCodeForm locale={locale} />
      </div>
      ) : null}

      <section className={isAdmin ? "mt-10" : "mt-6"}>
        {isAdmin ? <h2 className="text-xl font-semibold">{t.couponsTitle}</h2> : null}
        <p className="mt-1 text-sm text-muted-foreground">{t.couponsHint}</p>
        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
          {storeCoupons.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t.emptyCoupons}</p>
          ) : (
            <div className="overflow-hidden rounded-2xl border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t.code}</TableHead>
                    {isAdmin ? <TableHead>{t.store}</TableHead> : null}
                    <TableHead>{t.discount}</TableHead>
                    <TableHead>{t.minOrder}</TableHead>
                    <TableHead>{t.used}</TableHead>
                    <TableHead>{t.status}</TableHead>
                    {!isAdmin ? <TableHead className="text-right">{t.action}</TableHead> : null}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {storeCoupons.map((coupon) => (
                    <TableRow key={coupon.id}>
                      <TableCell className="font-mono font-medium">{coupon.code}</TableCell>
                      {isAdmin ? <TableCell className="text-muted-foreground">{coupon.businesses?.name}</TableCell> : null}
                      <TableCell>
                        {coupon.discount_type === "percentage"
                          ? `${coupon.discount_value}%`
                          : formatPrice(coupon.discount_value, "MXN", locale)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatPrice(coupon.min_order_cents, "MXN", locale)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {coupon.times_used}
                        {coupon.usage_limit ? ` / ${coupon.usage_limit}` : ""}
                      </TableCell>
                      <TableCell>
                        <Badge variant={coupon.is_active ? "default" : "secondary"}>
                          {coupon.is_active ? t.active : t.inactive}
                        </Badge>
                      </TableCell>
                      {!isAdmin ? (
                        <TableCell className="text-right">
                          <CouponToggle id={coupon.id} isActive={coupon.is_active} locale={locale} />
                        </TableCell>
                      ) : null}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          {!isAdmin ? <PromoCodeForm locale={locale} store /> : null}
        </div>
      </section>
    </main>
  );
}
