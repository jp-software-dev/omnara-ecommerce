import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { formatPrice, pickLocale } from "@/lib/format";
import { isSettled, reasonLabel, roleLabel, statusLabel } from "@/lib/returns";
import type { getReturnDetail } from "@/lib/supabase/queries";
import { ReturnMessageForm } from "./return-message-form";

type ReturnDetailData = NonNullable<Awaited<ReturnType<typeof getReturnDetail>>>;

const statusStyle = (status: string) =>
  status === "refunded"
    ? "bg-brand-soft text-brand-strong"
    : status === "rejected"
      ? "bg-destructive/10 text-destructive"
      : "bg-muted text-foreground";

// Same view for the buyer, the seller and the admin: only the `actions` slot
// (what each role may do next) differs between the pages that render it.
export function ReturnDetail({
  data,
  locale,
  actions,
}: {
  data: ReturnDetailData;
  locale: string;
  actions?: ReactNode;
}) {
  const en = locale === "en";
  const currency = data.currency === "USD" ? "USD" : "MXN";
  const item = data.order_items;
  const t = {
    order: en ? "Order" : "Pedido",
    product: en ? "Product" : "Producto",
    reason: en ? "Reason" : "Motivo",
    details: en ? "Details" : "Detalle",
    refund: en ? "Refund amount" : "Monto a reembolsar",
    refundNote: en
      ? "Proportional to any discount applied; shipping is not refunded."
      : "Proporcional al descuento aplicado; el envío no se reembolsa.",
    decision: en ? "Decision note" : "Nota de la decisión",
    refundId: en ? "Stripe refund" : "Reembolso en Stripe",
    simulatedRefund: en ? "Simulated refund (no money moves)" : "Reembolso simulado (no se mueve dinero)",
    thread: en ? "Conversation" : "Conversación",
    noMessages: en ? "No messages yet." : "Todavía no hay mensajes.",
  };

  return (
    <div className="grid gap-6">
      <section className="rounded-2xl border bg-card p-6 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">
            {item ? pickLocale(item.product_name_snapshot, locale) : t.product}
            {item ? ` × ${item.quantity}` : ""}
          </h2>
          <span
            className={cn("rounded-full px-3 py-1 text-xs font-medium", statusStyle(data.status))}
          >
            {statusLabel(data.status, locale)}
          </span>
        </div>
        <dl className="mt-4 grid gap-3">
          {data.orders ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{t.order}</dt>
              <dd className="font-mono text-brand-strong">{data.orders.order_number}</dd>
            </div>
          ) : null}
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{t.reason}</dt>
            <dd>{reasonLabel(data.reason, locale)}</dd>
          </div>
          {data.details ? (
            <div>
              <dt className="text-muted-foreground">{t.details}</dt>
              <dd className="mt-1 whitespace-pre-wrap">{data.details}</dd>
            </div>
          ) : null}
          <div className="flex items-end justify-between gap-4 border-t pt-3">
            <dt className="text-muted-foreground">{t.refund}</dt>
            <dd className="text-2xl font-semibold">
              {formatPrice(data.refund_amount_cents, currency, locale)}
            </dd>
          </div>
          <p className="text-xs text-muted-foreground">{t.refundNote}</p>
          {data.decision_note ? (
            <div className="rounded-xl bg-background p-4">
              <dt className="text-xs font-medium text-brand-strong">{t.decision}</dt>
              <dd className="mt-1 whitespace-pre-wrap">{data.decision_note}</dd>
            </div>
          ) : null}
          {data.stripe_refund_id ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">
                {data.stripe_refund_id.startsWith("demo-refund-") ? t.simulatedRefund : t.refundId}
              </dt>
              <dd className="font-mono text-xs">{data.stripe_refund_id}</dd>
            </div>
          ) : null}
        </dl>
        {actions ? <div className="mt-5 border-t pt-5">{actions}</div> : null}
      </section>

      <section className="rounded-2xl border bg-card p-6 text-sm">
        <h2 className="text-xl font-semibold">{t.thread}</h2>
        {data.return_messages.length === 0 ? (
          <p className="mt-2 text-muted-foreground">{t.noMessages}</p>
        ) : (
          <ul className="mt-4 grid gap-3">
            {data.return_messages.map((message) => (
              <li key={message.id} className="rounded-xl bg-background p-4">
                <p className="text-xs font-medium text-brand-strong">
                  {roleLabel(message.author_role, locale)}
                  <span className="font-normal text-muted-foreground">
                    {" · "}
                    {new Date(message.created_at).toLocaleString(locale === "en" ? "en-US" : "es-MX")}
                  </span>
                </p>
                <p className="mt-1 whitespace-pre-wrap">{message.body}</p>
                {message.attachment_url ? (
                  <a href={message.attachment_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={message.attachment_url}
                      alt={locale === "en" ? "Attached photo" : "Foto adjunta"}
                      className="max-h-48 rounded-xl border"
                    />
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {isSettled(data.status) ? null : <ReturnMessageForm returnId={data.id} locale={locale} />}
      </section>
    </div>
  );
}