import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { createServiceRoleClient } from "@/lib/supabase/service-role";
import { flushEmailsSoon } from "@/lib/email-outbox";
import { parseSessionMetadata, parseShipTo } from "@/lib/stripe-metadata";

export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: "Webhook not configured." }, { status: 400 });
  }

  const rawBody = await request.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      return placeOrder(event.id, event.data.object);
    case "charge.refunded":
      return recordCharge(event, event.data.object.payment_intent, event.data.object.refunded);
    case "charge.dispute.created":
      return recordCharge(event, event.data.object.payment_intent, false);
    default:
      // checkout.session.expired y el resto: no hay nada reservado que liberar
      return NextResponse.json({ received: true });
  }
}

async function placeOrder(eventId: string, session: Stripe.Checkout.Session) {
  // Un pago diferido llega primero sin pagar; se espera a async_payment_succeeded.
  if (session.payment_status !== "paid") return NextResponse.json({ received: true });

  const paymentIntentId = typeof session.payment_intent === "string" ? session.payment_intent : null;
  const metadata = parseSessionMetadata(session.metadata);
  if (!paymentIntentId || !metadata) {
    return NextResponse.json({ error: "Invalid session data." }, { status: 400 });
  }

  const details = session.collected_information?.shipping_details;
  const address = details
    ? {
        name: details.name,
        address: {
          line1: details.address.line1,
          line2: details.address.line2,
          city: details.address.city,
          state: details.address.state,
          postal_code: details.address.postal_code,
          country: details.address.country,
        },
      }
    : parseShipTo(session.metadata?.ship_to);

  const order = {
    order_number: `ORD-${session.id.slice(-8).toUpperCase()}`,
    user_id: metadata.user_id,
    total_cents: session.amount_total ?? 0,
    shipping_address_snapshot: address,
    stripe_payment_intent_id: paymentIntentId,
    // Los invitados reciben los correos en la dirección que escribieron al pagar.
    customer_email: session.customer_details?.email ?? session.customer_email ?? null,
  };

  const db = createServiceRoleClient();
  const { data: orderId, error } = metadata.checkout_id
    ? await db.rpc("place_stripe_checkout", { p_event_id: eventId, p_quote_id: metadata.checkout_id, p_order: order })
    : await db.rpc("place_stripe_order", {
        p_event_id: eventId,
        p_order: {
          ...order,
          currency: session.currency?.toUpperCase() ?? "MXN",
          subtotal_cents: (metadata.cart_items ?? []).reduce((sum, item) => sum + item.p * item.q, 0),
          shipping_cents: metadata.shipping_cents,
          discount_cents: metadata.discount_cents,
          promo_code: metadata.promo_code,
        },
        p_items: metadata.cart_items ?? [],
      });

  // Todo o nada: con un error no queda ningún pedido a medias y Stripe reintenta.
  if (error) {
    console.error("Stripe order failed:", eventId, error.message);
    return NextResponse.json({ error: "Could not create order." }, { status: 500 });
  }

  flushEmailsSoon();
  return NextResponse.json({ received: true, orderId });
}

async function recordCharge(
  event: Stripe.Event,
  paymentIntent: string | Stripe.PaymentIntent | null,
  fullyRefunded: boolean
) {
  const paymentIntentId = typeof paymentIntent === "string" ? paymentIntent : (paymentIntent?.id ?? null);
  const db = createServiceRoleClient();

  if (fullyRefunded && paymentIntentId) {
    const { error } = await db
      .from("orders")
      .update({ status: "refunded" })
      .eq("stripe_payment_intent_id", paymentIntentId);
    if (error) return NextResponse.json({ error: "Could not update order." }, { status: 500 });
  }

  const { error } = await db
    .from("stripe_events")
    .upsert({ id: event.id, type: event.type, payment_intent_id: paymentIntentId }, { ignoreDuplicates: true });
  if (error) return NextResponse.json({ error: "Could not record event." }, { status: 500 });

  return NextResponse.json({ received: true });
}
