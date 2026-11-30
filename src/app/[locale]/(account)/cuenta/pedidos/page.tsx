import { ChevronRight, PackageOpen } from "lucide-react";
import { Link, redirect } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import { getUserOrders } from "@/lib/supabase/queries";
import { formatPrice } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { groupOrders, stageHint, stageLabel } from "@/lib/order-groups";

const STATUS_LABELS: Record<string, { es: string; en: string }> = {
  pending: { es: "Pendiente", en: "Pending" },
  paid: { es: "Pagado", en: "Paid" },
  fulfilled: { es: "Enviado", en: "Fulfilled" },
  completed: { es: "Completado", en: "Completed" },
  cancelled: { es: "Cancelado", en: "Cancelled" },
  refunded: { es: "Reembolsado", en: "Refunded" },
};

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  paid: "bg-brand-soft text-brand-strong",
  fulfilled: "bg-brand-soft text-brand-strong",
  completed: "bg-brand-soft text-brand-strong",
  cancelled: "bg-muted text-muted-foreground",
  refunded: "bg-muted text-muted-foreground",
};

export default async function OrdersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const es = locale !== "en";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect({ href: "/login", locale });
    return null;
  }

  const orders = await getUserOrders(user.id);

  const t = {
    eyebrow: es ? "Mi cuenta" : "My account",
    title: es ? "Mis pedidos" : "My orders",
    subtitle: es
      ? "Cada compra puede incluir varios envíos, uno por tienda."
      : "Each purchase can include several shipments, one per store.",
    empty: es ? "Todavía no has hecho ningún pedido." : "You haven't placed any orders yet.",
    browse: es ? "Ver productos" : "Browse products",
    items: (n: number) =>
      es ? `${n} artículo${n === 1 ? "" : "s"}` : `${n} item${n === 1 ? "" : "s"}`,
  };

  return (
    <main>
      <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">{t.eyebrow}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t.title}</h1>
      <p className="mt-2 text-muted-foreground">{t.subtitle}</p>

      {orders.length === 0 ? (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border bg-card p-10 text-center">
          <PackageOpen className="size-10 text-muted-foreground" />
          <p className="text-muted-foreground">{t.empty}</p>
          <Link
            href="/"
            className={cn(buttonVariants({ size: "lg" }), "mt-2")}
          >
            {t.browse}
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8">
          {groupOrders(orders).map((group) => (
            <section key={group.stage} aria-labelledby={`stage-${group.stage}`}>
              <h2 id={`stage-${group.stage}`} className="text-lg font-medium">
                {stageLabel(group.stage, locale)}{" "}
                <span className="text-sm font-normal text-muted-foreground">({group.orders.length})</span>
              </h2>
              {stageHint(group.stage, locale) ? (
                <p className="text-sm text-muted-foreground">{stageHint(group.stage, locale)}</p>
              ) : null}
              <ul className="mt-3 space-y-3">
                {group.orders.map((order) => {
                  const label = STATUS_LABELS[order.status];
                  const itemCount = order.order_items.reduce((sum, item) => sum + item.quantity, 0);
                  return (
                    <li key={order.id}>
                      <Link
                        href={`/cuenta/pedidos/${order.id}`}
                        className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-foreground/5"
                      >
                        <div>
                          <p className="font-mono font-semibold text-brand-strong">{order.order_number}</p>
                          <p className="mt-0.5 text-sm text-muted-foreground">
                            {new Date(order.created_at).toLocaleDateString(es ? "es-MX" : "en-US", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                            {" · "}
                            {t.items(itemCount)}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span
                            className={cn(
                              "rounded-full px-3 py-1 text-xs font-medium",
                              STATUS_STYLES[order.status] ?? "bg-muted text-muted-foreground"
                            )}
                          >
                            {label ? label[es ? "es" : "en"] : order.status}
                          </span>
                          <span className="text-lg font-semibold">
                            {formatPrice(order.total_cents, order.currency === "USD" ? "USD" : "MXN", locale)}
                          </span>
                          <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}