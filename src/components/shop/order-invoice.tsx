import type { ReactNode } from "react";
import { pickLocale, formatPrice } from "@/lib/format";
import type { Json } from "@/lib/supabase/types";
import { OrderStatusStepper } from "./order-status-stepper";
import { PrintButton } from "./print-button";

type InvoiceItem = {
  id: string;
  quantity: number;
  unit_price_cents: number;
  product_name_snapshot: Json;
  shipped_at?: string | null;
  tracking_number?: string | null;
};

type ShippingSnapshot = {
  name?: string | null;
  address?: {
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    postal_code?: string | null;
    country?: string | null;
  } | null;
} | null;

export type InvoiceOrder = {
  order_number: string;
  status?: string;
  currency: string;
  subtotal_cents: number;
  shipping_cents: number;
  discount_cents: number;
  promo_code: string | null;
  total_cents: number;
  created_at: string;
  shipping_address_snapshot?: Json | null;
  tracking_number?: string | null;
  order_items: InvoiceItem[];
};

export function OrderInvoice({
  order,
  locale,
  trackingSlot,
  ticketHref,
}: {
  order: InvoiceOrder;
  locale: string;
  trackingSlot?: ReactNode;
  /** Where the PDF of this receipt can be downloaded (the sample receipt route). */
  ticketHref?: string;
}) {
  const currency = order.currency === "USD" ? "USD" : "MXN";
  const price = (cents: number) => formatPrice(cents, currency, locale);
  const shipping = order.shipping_address_snapshot as ShippingSnapshot;

  const t = {
    summary: locale === "en" ? "Order summary" : "Resumen de tu compra",
    orderNumber: locale === "en" ? "Order number" : "Número de pedido",
    ticket: locale === "en" ? "Download receipt (PDF)" : "Descargar comprobante (PDF)",
    sample: locale === "en" ? "Sample receipt: not a tax invoice." : "Comprobante de ejemplo: no es una factura fiscal.",
    itemShipped: locale === "en" ? "Shipped" : "Enviado",
    subtotal: locale === "en" ? "Subtotal" : "Subtotal",
    discount: locale === "en" ? "Discount" : "Descuento",
    shippingLabel: locale === "en" ? "Shipping" : "Envío",
    free: locale === "en" ? "Free" : "Gratis",
    total: locale === "en" ? "Total" : "Total",
    shipTo: locale === "en" ? "Delivery address" : "Dirección de entrega",
    tracking: locale === "en" ? "Tracking number" : "Número de rastreo",
    print: locale === "en" ? "Print receipt" : "Imprimir recibo",
  };

  return (
    <div className="rounded-2xl border bg-card p-6 print:border-none print:p-0">
      <h2 className="text-2xl font-semibold tracking-tight">{t.summary}</h2>

      <div className="mt-4">
        <p className="text-xs text-muted-foreground">{t.orderNumber}</p>
        <p className="font-mono text-lg font-semibold text-brand-strong">{order.order_number}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {new Date(order.created_at).toLocaleDateString(locale === "en" ? "en-US" : "es-MX", { timeZone: "America/Mexico_City" })}
        </p>
      </div>

      {order.status ? (
        <div className="mt-4">
          <OrderStatusStepper status={order.status} locale={locale} />
        </div>
      ) : null}

      <ul className="mt-5 divide-y border-t">
        {order.order_items.map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-4 py-3 text-sm">
            <div className="min-w-0">
              <p className="font-medium">{pickLocale(item.product_name_snapshot, locale) || "Producto"}</p>
              <p className="text-muted-foreground">× {item.quantity}</p>
              {item.shipped_at ? (
                <p className="text-xs text-muted-foreground">
                  {t.itemShipped}
                  {item.tracking_number ? (
                    <>
                      {" · "}
                      {t.tracking}: <span className="font-mono">{item.tracking_number}</span>
                    </>
                  ) : null}
                </p>
              ) : null}
            </div>
            <p className="shrink-0 font-semibold">{price(item.unit_price_cents * item.quantity)}</p>
          </li>
        ))}
      </ul>

      <div className="space-y-2 border-t pt-4 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">{t.subtotal}</span>
          <span>{price(order.subtotal_cents)}</span>
        </div>
        {order.discount_cents > 0 ? (
          <div className="flex justify-between text-brand-strong">
            <span>
              {t.discount}
              {order.promo_code ? ` (${order.promo_code})` : ""}
            </span>
            <span>-{price(order.discount_cents)}</span>
          </div>
        ) : null}
        <div className="flex justify-between">
          <span className="text-muted-foreground">{t.shippingLabel}</span>
          <span>{order.shipping_cents === 0 ? t.free : price(order.shipping_cents)}</span>
        </div>
        <div className="flex items-end justify-between border-t pt-4">
          <span className="text-xl font-semibold">{t.total}</span>
          <span className="text-3xl font-semibold">{price(order.total_cents)}</span>
        </div>
      </div>

      {shipping?.address ? (
        <div className="mt-5 rounded-xl bg-background p-4 text-sm">
          <p className="font-semibold">{t.shipTo}</p>
          <p className="mt-1 text-muted-foreground">
            {shipping.name}
            <br />
            {[shipping.address.line1, shipping.address.line2].filter(Boolean).join(", ")}
            <br />
            {[shipping.address.city, shipping.address.state, shipping.address.postal_code]
              .filter(Boolean)
              .join(", ")}
            <br />
            {shipping.address.country}
          </p>
        </div>
      ) : null}

      {order.tracking_number || trackingSlot ? (
        <div className="mt-4 text-sm">
          <p className="font-semibold">{t.tracking}</p>
          {trackingSlot ?? (
            <p className="mt-1 font-mono text-muted-foreground">{order.tracking_number}</p>
          )}
        </div>
      ) : null}

      <p className="mt-4 text-xs text-muted-foreground">{t.sample}</p>

      <div className="mt-4 flex flex-wrap items-center gap-3 print:hidden">
        {ticketHref ? (
          <a
            href={ticketHref}
            className="inline-flex h-10 items-center rounded-lg border bg-card px-4 text-sm font-semibold text-brand-strong transition-colors hover:bg-muted"
            // the route answers with a PDF attachment, so the browser downloads it
            download
          >
            {t.ticket}
          </a>
        ) : null}
        <PrintButton label={t.print} />
      </div>
    </div>
  );
}