import { CheckCircle2, XCircle } from "lucide-react";
import { Link, redirect } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DemoBanner } from "@/components/shop/demo-banner";
import { ClearCartOnMount } from "@/components/shop/clear-cart-on-mount";
import { CheckoutStepper } from "@/components/shop/checkout-stepper";
import { OrderInvoice } from "@/components/shop/order-invoice";
import { ShipmentTracker } from "@/components/shop/shipment-tracker";
import { createClient } from "@/lib/supabase/server";
import { getOrderTrackingByToken } from "@/lib/supabase/queries";
import { getDemoOrder, getOrderBySessionId } from "./actions";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default async function CheckoutConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ session_id?: string; demo_order?: string; token?: string }>;
}) {
  const { locale } = await params;
  const { session_id: sessionId, demo_order: demoOrderId, token } = await searchParams;
  const isDemo = Boolean(demoOrderId && token);
  const es = locale !== "en";

  if (!sessionId && !isDemo) {
    redirect({ href: "/", locale });
    return null;
  }

  // A simulated order already exists when we get here; a Stripe one may still be
  // waiting for its webhook, hence the short retry loop.
  let order = isDemo
    ? await getDemoOrder(demoOrderId as string, token as string)
    : await getOrderBySessionId(sessionId as string);
  for (let attempt = 0; attempt < 5 && !order && !isDemo; attempt++) {
    await sleep(800);
    order = await getOrderBySessionId(sessionId as string);
  }

  // A simulated order is followed from here: the token opens the tracking and lets a guest
  // close the order. Opening it also applies any step that is already due.
  let tracking: Awaited<ReturnType<typeof getOrderTrackingByToken>> = [];
  if (isDemo && order) {
    await (await createClient()).rpc("advance_order_shipments", { p_order: demoOrderId as string, p_token: token as string });
    tracking = await getOrderTrackingByToken(demoOrderId as string, token as string);
  }

  const t = {
    paid: es ? "Pago confirmado" : "Payment confirmed",
    paidText: es
      ? "Te enviaremos la confirmación por correo en cuanto esté lista."
      : "We'll email you the confirmation as soon as it's ready.",
    title: es ? "Gracias. Tu compra está en marcha." : "Thank you. Your order is on its way.",
    cancelled: es ? "Pedido cancelado" : "Order cancelled",
    cancelledText: es
      ? "El reembolso es simulado: no se mueve dinero."
      : "The refund is simulated: no money moves.",
    cancelledTitle: es ? "Tu compra se canceló." : "Your order was cancelled.",
    pending: es
      ? "Estamos terminando de procesar tu pedido — actualiza esta página en unos segundos."
      : "We're finishing up your order — refresh this page in a few seconds.",
    continueShopping: es ? "Seguir comprando" : "Continue shopping",
    viewOrders: es ? "Ver mis pedidos" : "View my orders",
    packagesTitle: es ? "Cada paquete tiene su propio seguimiento" : "Each package has its own tracking",
    packagesText: es
      ? "Puedes cancelar o confirmar la entrega de cada uno por separado."
      : "You can cancel or confirm the delivery of each one separately.",
    helpTitle: es ? "¿Necesitas ayuda con esta compra?" : "Need help with this order?",
    helpText: es
      ? "Si algo no coincide con tu pedido, escríbenos y lo revisamos."
      : "If something doesn't match your order, write to us and we'll look into it.",
    helpCta: es ? "Contactar con soporte →" : "Contact support →",
  };

  const cancelled = order?.status === "cancelled";

  if (!order) {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
        <p className="text-muted-foreground">{t.pending}</p>
      </main>
    );
  }

  return (
    <main
      className={cn(
        "mx-auto w-full flex-1 px-4 pt-6 pb-16",
        isDemo ? "max-w-6xl" : "max-w-3xl"
      )}
    >
      <ClearCartOnMount />

      <CheckoutStepper
        step={3}
        labels={[
          es ? "Dirección y envíos" : "Address & shipping",
          es ? "Revisión y pago" : "Review & payment",
          es ? "Confirmación" : "Confirmation",
        ]}
      />

      <div className="mt-6 flex gap-3 rounded-2xl bg-brand-soft p-5">
        {cancelled ? (
          <XCircle className="mt-0.5 size-6 shrink-0 text-brand-strong" />
        ) : (
          <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-brand-strong" />
        )}
        <div>
          <p className="font-semibold text-brand-strong">{cancelled ? t.cancelled : t.paid}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{cancelled ? t.cancelledText : t.paidText}</p>
        </div>
      </div>

      <h1 className="mt-8 text-4xl font-semibold tracking-tight">{cancelled ? t.cancelledTitle : t.title}</h1>

      <div className="mt-6">
        <DemoBanner locale={locale} simulated={isDemo} />
      </div>

      <div className={cn("mt-8", isDemo && "grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]")}>
        {isDemo ? (
          <div className="space-y-4">
            <ShipmentTracker shipments={tracking} locale={locale} token={token} />
            {tracking.length > 1 ? (
              <div className="rounded-2xl bg-brand-soft p-5 print:hidden">
                <p className="font-semibold text-brand-strong">{t.packagesTitle}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{t.packagesText}</p>
              </div>
            ) : null}
          </div>
        ) : null}

        <aside className={cn("space-y-4", isDemo && "lg:sticky lg:top-32")}>
          <OrderInvoice
            order={order}
            locale={locale}
            ticketHref={isDemo ? `/api/orders/${demoOrderId}/ticket?token=${token}&lang=${locale}` : undefined}
          />
          <div className="rounded-2xl border bg-card p-5 print:hidden">
            <p className="font-semibold">{t.helpTitle}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t.helpText}</p>
            <Link
              href="/contacto"
              className="mt-3 inline-block text-sm font-medium text-brand-strong hover:underline"
            >
              {t.helpCta}
            </Link>
          </div>
        </aside>
      </div>

      <div className="mt-8 flex flex-wrap gap-3 print:hidden">
        <Button
          variant="outline"
          size="lg"
          nativeButton={false}
          render={<Link href="/">{t.continueShopping}</Link>}
        />
        <Button
          size="lg"
          nativeButton={false}
          render={<Link href="/cuenta/pedidos">{t.viewOrders}</Link>}
        />
      </div>
    </main>
  );
}