import { ArrowLeft, Star } from "lucide-react";
import { Link, redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { getOrderDetail, getOrderTracking, getReturnsByOrder } from "@/lib/supabase/queries";
import { pickLocale } from "@/lib/format";
import { OrderInvoice } from "@/components/shop/order-invoice";
import { RequestReturnForm } from "@/components/shop/request-return-form";
import { isReturnEligible, statusLabel } from "@/lib/returns";
import { ShipmentTracker } from "@/components/shop/shipment-tracker";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const es = locale !== "en";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect({ href: "/login", locale });
    return null;
  }

  // Lazy scheduler: opening an order applies any step that is already due, so the
  // timeline is right even before the periodic job has run. Errors are not fatal.
  await supabase.rpc("advance_order_shipments", { p_order: id });

  const order = await getOrderDetail(id);

  // RLS also lets a vendor see an order that includes their own item — but this
  // is the *customer's* account section, so only the buyer gets to view it here.
  if (!order || order.user_id !== user.id) {
    redirect({ href: "/cuenta/pedidos", locale });
    return null;
  }

  const [returnsByItem, tracking] = await Promise.all([getReturnsByOrder(order.id), getOrderTracking(order.id)]);
  const returnableItems = order.order_items.filter(
    (item) => returnsByItem.has(item.id) || isReturnEligible(item, order.status)
  );

  const t = {
    eyebrow: es ? "Mi cuenta" : "My account",
    title: es ? "Pedido" : "Order",
    returnsTitle: es ? "Devoluciones" : "Returns",
    returnsHint: es
      ? "Los artículos que ya se enviaron se pueden devolver dentro de 30 días."
      : "Items that have shipped can be returned within 30 days.",
    viewReturn: es ? "Ver devolución" : "View return",
    back: es ? "Volver a mis pedidos" : "Back to my orders",
    delivered: es ? "¿Ya recibiste tu pedido?" : "Already received it?",
    deliveredHint: es
      ? "Cuéntale a otros compradores qué te pareció."
      : "Let others know what you think.",
    review: es ? "Dejar reseña" : "Leave a review",
  };

  // A review is offered once the customer has confirmed the delivery of that item
  // (completed_at). One order can mix several sellers who ship separately, so this is
  // decided per item, not per order.
  const purchasedProducts = Array.from(
    new Map(
      order.order_items
        .filter((item) => item.completed_at)
        .map((item) => ({
          slug: item.product_variants?.products?.slug,
          name: pickLocale(item.product_name_snapshot, locale) || "Producto",
        }))
        .filter((product): product is { slug: string; name: string } => Boolean(product.slug))
        .map((product) => [product.slug, product] as const)
    ).values()
  );

  return (
    <main className="space-y-6">
      <div>
        <Link
          href="/cuenta/pedidos"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-strong hover:underline"
        >
          <ArrowLeft className="size-4" />
          {t.back}
        </Link>
        <p className="mt-4 text-xs font-semibold tracking-wide text-brand-strong uppercase">
          {t.eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          {t.title} <span className="font-mono text-brand-strong">{order.order_number}</span>
        </h1>
      </div>

      <ShipmentTracker shipments={tracking} locale={locale} />

      <OrderInvoice order={order} locale={locale} ticketHref={`/api/orders/${order.id}/ticket?lang=${locale}`} />

      {returnableItems.length > 0 ? (
        <section className="rounded-2xl border bg-card p-6">
          <h2 className="text-xl font-semibold">{t.returnsTitle}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t.returnsHint}</p>
          <ul className="mt-4 space-y-3">
            {returnableItems.map((item) => {
              const existing = returnsByItem.get(item.id);
              return (
                <li key={item.id} className="rounded-xl bg-background p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium">
                      {pickLocale(item.product_name_snapshot, locale) || "Producto"}
                    </span>
                    {existing ? (
                      <span className="flex items-center gap-3">
                        <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-strong">
                          {statusLabel(existing.status, locale)}
                        </span>
                        <Link
                          href={`/cuenta/devoluciones/${existing.id}`}
                          className="font-medium text-brand-strong hover:underline"
                        >
                          {t.viewReturn}
                        </Link>
                      </span>
                    ) : null}
                  </div>
                  {existing ? null : <RequestReturnForm orderItemId={item.id} locale={locale} />}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {(order.status === "paid" || order.status === "fulfilled" || order.status === "completed") &&
      purchasedProducts.length > 0 ? (
        <section className="rounded-2xl border bg-card p-6">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Star className="size-5 text-brand-strong" />
            {t.delivered}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{t.deliveredHint}</p>
          <ul className="mt-4 space-y-2">
            {purchasedProducts.map((product) => (
              <li key={product.slug}>
                <Link
                  href={`/producto/${product.slug}`}
                  className="text-sm font-medium text-brand-strong hover:underline"
                >
                  {t.review}: {product.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}