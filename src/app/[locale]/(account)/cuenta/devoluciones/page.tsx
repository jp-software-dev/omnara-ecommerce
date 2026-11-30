import { ChevronRight } from "lucide-react";
import { Link, redirect } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import { getMyReturns } from "@/lib/supabase/queries";
import { formatPrice, pickLocale } from "@/lib/format";
import { reasonLabel, statusLabel } from "@/lib/returns";

export default async function MyReturnsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const en = locale === "en";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect({ href: "/login", locale });
    return null;
  }

  const returns = await getMyReturns(user.id);

  return (
    <main>
      <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">
        {en ? "My account" : "Mi cuenta"}
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        {en ? "My returns" : "Mis devoluciones"}
      </h1>
      <p className="mt-2 text-muted-foreground">
        {en
          ? "Each return is handled per item, with the store that sold it."
          : "Cada devolución se gestiona por artículo, con la tienda que lo vendió."}
      </p>

      {returns.length === 0 ? (
        <p className="mt-8 rounded-2xl border bg-card p-6 text-sm text-muted-foreground">
          {en
            ? "You haven't requested any returns. You can do it from an order once its items have shipped."
            : "No has pedido devoluciones. Puedes hacerlo desde un pedido cuando sus artículos ya se enviaron."}
        </p>
      ) : (
        <ul className="mt-8 space-y-3">
          {returns.map((item) => (
            <li key={item.id}>
              <Link
                href={`/cuenta/devoluciones/${item.id}`}
                className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-foreground/5"
              >
                <div className="min-w-0">
                  <p className="font-semibold">
                    {item.order_items ? pickLocale(item.order_items.product_name_snapshot, locale) : "—"}
                  </p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    <span className="font-mono">{item.orders?.order_number}</span> ·{" "}
                    {reasonLabel(item.reason, locale)} ·{" "}
                    {formatPrice(item.refund_amount_cents, item.currency === "USD" ? "USD" : "MXN", locale)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium",
                      item.status === "refunded"
                        ? "bg-brand-soft text-brand-strong"
                        : "bg-muted text-foreground"
                    )}
                  >
                    {statusLabel(item.status, locale)}
                  </span>
                  <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}