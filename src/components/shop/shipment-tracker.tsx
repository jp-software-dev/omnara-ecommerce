import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { carrierName, formatShipmentTime, shipmentNoticeText, shipmentStepLabel } from "@/lib/shipping";
import type { TrackedShipment } from "@/lib/supabase/queries";
import { CancelShipmentButton } from "./cancel-shipment-button";
import { RateShipment } from "./rate-shipment";
import { ConfirmDeliveryButton } from "./confirm-delivery-button";

const initialsOf = (name: string) =>
  name
    .split(/[\s·]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

/**
 * Tracking of every shipment of an order. Past steps show the real time; steps still to
 * come show the estimated time from the same calendar the scheduler follows. When a
 * shipment is delivered, the customer closes it with "Ya lo recibí".
 */
export function ShipmentTracker({
  shipments,
  locale,
  canConfirm = true,
  token,
}: {
  shipments: TrackedShipment[];
  locale: string;
  canConfirm?: boolean;
  /** Guest orders confirm the delivery with the order's secret token. */
  token?: string;
}) {
  if (shipments.length === 0) return null;
  const en = locale === "en";

  return (
    <div className="grid gap-4 print:hidden">
      {shipments.map((shipment, index) => {
        const current = shipment.steps.filter((step) => step.done).at(-1)?.status ?? shipment.status;
        const delivery = shipment.steps.find((step) => step.status === "delivered");
        const sellerName = shipment.sellerName ?? "Omnara";
        const total = shipment.steps.length;

        return (
          <section key={shipment.id} className="rounded-2xl border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft font-heading text-sm font-semibold text-brand-strong">
                  {initialsOf(sellerName)}
                </div>
                <div>
                  <p className="font-semibold text-brand-strong">{sellerName}</p>
                  <p className="text-xs text-muted-foreground">
                    {shipments.length > 1
                      ? en
                        ? `Shipment ${index + 1} of ${shipments.length}`
                        : `Envío ${index + 1} de ${shipments.length}`
                      : en
                        ? "Shipment tracking"
                        : "Seguimiento del envío"}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-strong">
                {shipmentStepLabel(current, locale)}
              </span>
            </div>

            {shipment.tracking_number ? (
              <p className="mt-3 text-sm text-muted-foreground">
                {carrierName(shipment.tracking_number) ?? (en ? "Carrier" : "Paquetería")} ·{" "}
                <span className="font-mono">{shipment.tracking_number}</span> ·{" "}
                {en ? "simulated carrier (educational demo)" : "paquetería simulada (demostración educativa)"}
              </p>
            ) : null}

            {shipment.notice ? (
              <p
                role="status"
                className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200"
              >
                {shipmentNoticeText(shipment.notice, locale, shipment.notice.until ? formatShipmentTime(shipment.notice.until, locale) : null)}
              </p>
            ) : null}

            {delivery && !delivery.done && shipment.status !== "cancelled" ? (
              <p className="mt-3 rounded-xl bg-background px-4 py-3 text-sm">
                {en ? "Estimated delivery: " : "Entrega estimada: "}
                <strong>{delivery.at ? formatShipmentTime(delivery.at, locale) : "—"}</strong>
              </p>
            ) : null}

            <div
              aria-hidden
              className="mt-4 grid gap-1.5"
              style={{ gridTemplateColumns: `repeat(${Math.max(total, 1)}, minmax(0, 1fr))` }}
            >
              {shipment.steps.map((step) => (
                <span
                  key={step.status}
                  className={cn("h-1.5 rounded-full", step.done ? "bg-primary" : "bg-muted")}
                />
              ))}
            </div>

            <ol className="mt-4 space-y-3 text-sm">
              {shipment.steps.map((step) => {
                const isCurrent = step.status === current && step.done;
                return (
                  <li
                    key={step.status}
                    className={cn("flex items-center gap-3", !step.done && "text-muted-foreground")}
                  >
                    <span
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                        step.done
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border",
                        isCurrent && "ring-4 ring-primary/20"
                      )}
                    >
                      {step.done ? <Check className="size-3" /> : null}
                    </span>
                    <span className={step.done ? "font-medium text-foreground" : ""}>
                      {shipmentStepLabel(step.status, locale)}
                    </span>
                    {step.at ? (
                      <span className="text-muted-foreground">
                        {step.done ? "" : "est. "}
                        {formatShipmentTime(step.at, locale)}
                      </span>
                    ) : step.status === "completed" && !step.done ? (
                      <span className="text-muted-foreground">
                        {en ? "when you confirm the delivery" : "cuando confirmes la entrega"}
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ol>

            {canConfirm && (shipment.status === "confirmed" || shipment.status === "preparing") ? (
              <div className="mt-5 border-t pt-4">
                <p className="mb-2 text-sm text-muted-foreground">
                  {en
                    ? "Changed your mind? You can cancel while it has not shipped."
                    : "¿Cambiaste de opinión? Puedes cancelarlo mientras no haya salido."}
                </p>
                <CancelShipmentButton shipmentId={shipment.id} locale={locale} token={token} />
              </div>
            ) : null}

            {canConfirm && shipment.status === "completed" ? (
              <div className="mt-4 border-t pt-4">
                {shipment.rating ? (
                  <p className="text-sm">
                    {en ? "Your delivery rating: " : "Tu calificación de la entrega: "}
                    <strong aria-label={`${shipment.rating.rating}/5`}>{"★".repeat(shipment.rating.rating)}{"☆".repeat(5 - shipment.rating.rating)}</strong>
                    {shipment.rating.comment ? <span className="text-muted-foreground"> · {shipment.rating.comment}</span> : null}
                  </p>
                ) : (
                  <RateShipment shipmentId={shipment.id} locale={locale} token={token} />
                )}
              </div>
            ) : null}

            {canConfirm && shipment.status === "delivered" ? (
              <div className="mt-5 border-t pt-4">
                <p className="text-sm text-muted-foreground">
                  {en
                    ? "Did your order arrive? Confirming closes the order and lets you review the product."
                    : "¿Ya te llegó tu pedido? Al confirmarlo se cierra el pedido y puedes reseñar el producto."}
                </p>
                <ConfirmDeliveryButton shipmentId={shipment.id} locale={locale} token={token} />
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}