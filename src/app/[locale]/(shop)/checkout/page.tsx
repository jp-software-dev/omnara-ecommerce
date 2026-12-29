"use client";

import { use, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { unstable_rethrow } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, Lock, PackageCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { NumericInput } from "@/components/ui/numeric-input";
import { Field, FieldLabel } from "@/components/ui/field";
import { DemoBanner } from "@/components/shop/demo-banner";
import { CheckoutStepper } from "@/components/shop/checkout-stepper";
import { formatAddressLine, type SavedAddress } from "@/lib/addresses";
import { formatPrice, convertToUsd } from "@/lib/format";
import { CartPriceAlert } from "@/components/shop/cart-price-alert";
import { computeShippingBySeller, FLAT_SHIPPING_MXN_CENTS } from "@/lib/shipping";
import {
  cartItemCount,
  cartSubtotalMxnCents,
  useCartHydrated,
  useCartStore,
  type CartItem,
} from "@/stores/cart-store";
import { useCurrencyStore } from "@/stores/currency-store";
import {
  createCheckoutSession,
  getCheckoutContext,
  getStoreShippingInfo,
  previewPromoCode,
  type StoreShippingInfo,
} from "./actions";

const OFFICIAL_KEY = "__omnara";

const initialsOf = (name: string) =>
  name
    .split(/[\s·]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

type Group = { key: string; name: string; vendorId: string | null; items: CartItem[] };

export default function CheckoutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  const es = locale !== "en";
  const L = (esText: string, enText: string) => (es ? esText : enText);

  const items = useCartStore((state) => state.items);
  const hydrated = useCartHydrated();
  const currency = useCurrencyStore((state) => state.currency);
  const usdExchangeRate = useCurrencyStore((state) => state.usdExchangeRate);

  const [step, setStep] = useState<1 | 2>(1);
  const [accepted, setAccepted] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [freeShippingThresholdMxnCents, setFreeShippingThresholdMxnCents] = useState<number | null>(
    null
  );
  // Saved addresses of a signed-in buyer; `addressId === null` means "enter it in Stripe".
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [addressId, setAddressId] = useState<string | null>(null);
  // Simulated payment (no Stripe configured): the address is typed here instead of in Stripe.
  const [demoPayments, setDemoPayments] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [demoAddr, setDemoAddr] = useState({
    recipientName: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "MX" as const,
  });
  const [promoInput, setPromoInput] = useState("");
  const [promoChecking, setPromoChecking] = useState(false);
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountMxnCents: number } | null>(
    null
  );

  useEffect(() => {
    getCheckoutContext().then((ctx) => {
      setFreeShippingThresholdMxnCents(ctx.freeShippingThresholdMxnCents);
      setAddresses(ctx.addresses);
      // Preselect the default address (they come back default first).
      setAddressId(ctx.addresses.find((address) => address.is_default)?.id ?? null);
      setDemoPayments(ctx.demoPayments);
      setSignedIn(ctx.signedIn);
    });
  }, []);

  // Each store's own shipping cost and estimated delivery window (calculated on the server).
  const [storeInfo, setStoreInfo] = useState<Record<string, StoreShippingInfo>>({});
  const vendorKey = [...new Set(items.map((item) => item.vendorId ?? ""))].sort().join(",");
  // `vendorKey` es "" tanto con el carrito aún sin cargar como con solo la tienda oficial:
  // por eso también depende de que ya haya artículos.
  const hasItems = items.length > 0;
  useEffect(() => {
    if (!hasItems) return;
    const ids = vendorKey.split(",").map((id) => id || null);
    getStoreShippingInfo(ids).then(setStoreInfo);
  }, [vendorKey, hasItems]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const subtotal = cartSubtotalMxnCents(items);
  const units = cartItemCount(items);
  const shippingQuote =
    freeShippingThresholdMxnCents === null
      ? null
      : computeShippingBySeller(
          items.map((item) => ({ sellerId: item.vendorId, amountCents: item.unitPriceMxnCents * item.quantity })),
          freeShippingThresholdMxnCents,
          FLAT_SHIPPING_MXN_CENTS,
          Object.fromEntries(
            Object.entries(storeInfo).map(([id, info]) => [id, info.costMxnCents])
          )
        );
  const shippingMxnCents = shippingQuote?.totalCents ?? FLAT_SHIPPING_MXN_CENTS;
  const discountMxnCents = appliedPromo?.discountMxnCents ?? 0;
  const totalMxnCents = Math.max(0, subtotal - discountMxnCents) + shippingMxnCents;

  const display = (mxnCents: number) =>
    formatPrice(
      currency === "USD" ? convertToUsd(mxnCents, usdExchangeRate) : mxnCents,
      currency,
      locale
    );

  const officialName = L("Omnara · Tienda oficial", "Omnara · Official store");

  // Agrupa los artículos por vendedor (igual que el carrito).
  const groups = useMemo(() => {
    const map = new Map<string, Group>();
    for (const item of items) {
      const key = item.sellerSlug ?? OFFICIAL_KEY;
      const existing = map.get(key);
      if (existing) {
        existing.items.push(item);
      } else {
        map.set(key, { key, name: item.sellerName ?? officialName, vendorId: item.vendorId ?? null, items: [item] });
      }
    }
    return [...map.values()];
  }, [items, officialName]);

  const unitsLabel = units === 1 ? L("producto", "item") : L("productos", "items");
  const sellersLabel =
    groups.length === 1 ? L("vendedor", "seller") : L("vendedores", "sellers");
  const packagesLabel =
    groups.length === 1 ? L("paquete", "package") : L("paquetes", "packages");
  const storesLabel = groups.length === 1 ? L("tienda", "store") : L("tiendas", "stores");
  const shortDate = (iso: string) =>
    new Intl.DateTimeFormat(locale === "en" ? "en-US" : "es-MX", {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "America/Mexico_City",
    }).format(new Date(iso));
  const etaFor = (group: Group) => {
    const info = storeInfo[group.vendorId ?? "platform"];
    if (!info) return L("Calculando la entrega…", "Estimating delivery…");
    const from = shortDate(info.earliestIso);
    const to = shortDate(info.latestIso);
    return from === to
      ? L(`Entrega estimada: ${from}`, `Estimated delivery: ${from}`)
      : L(`Entrega estimada: ${from} – ${to}`, `Estimated delivery: ${from} – ${to}`);
  };
  const shippingFor = (group: Group) => {
    const cents = shippingQuote?.perSeller.find((p) => p.sellerId === group.vendorId)?.shippingCents;
    if (cents === undefined) return "";
    return cents === 0 ? L("Envío gratis", "Free shipping") : L(`Envío ${display(cents)}`, `Shipping ${display(cents)}`);
  };
  const shippingText = shippingMxnCents === 0 ? L("gratis", "free") : display(shippingMxnCents);

  const demoComplete = Boolean(
    demoAddr.recipientName.trim() &&
      demoAddr.line1.trim() &&
      demoAddr.city.trim() &&
      demoAddr.state.trim() &&
      demoAddr.postalCode.trim()
  );
  const addressReady = addressId !== null || (demoPayments && demoComplete);

  const selectedAddress = addresses.find((address) => address.id === addressId);
  const addressSummary = selectedAddress
    ? { name: selectedAddress.recipient_name, line: formatAddressLine(selectedAddress) }
    : demoPayments && demoComplete
      ? {
          name: demoAddr.recipientName,
          line: [demoAddr.line1, demoAddr.line2, demoAddr.city, demoAddr.state, demoAddr.postalCode]
            .filter(Boolean)
            .join(", "),
        }
      : null;

  const t = {
    paying: L("Redirigiendo a Stripe...", "Redirecting to Stripe..."),
    placing: L("Creando tu pedido...", "Placing your order..."),
    subtotal: "Subtotal",
    shipping: L("Envío", "Shipping"),
    free: L("Gratis", "Free"),
    discount: L("Descuento", "Discount"),
    total: "Total",
    promoLabel: L("Código promocional", "Promo code"),
    apply: L("Aplicar", "Apply"),
    checking: L("Verificando...", "Checking..."),
    remove: L("Quitar", "Remove"),
    promoApplied: L("Código aplicado", "Code applied"),
    promoInvalid: L("Ese código no es válido para este pedido.", "That code isn't valid for this order."),
    promoErrors: {
      expired: L("Ese código ya venció.", "That code has expired."),
      limit_reached: L("Ese código ya agotó sus usos.", "That code has no uses left."),
      min_order: L(
        "Tu pedido no alcanza el mínimo para ese código.",
        "Your order doesn't reach the minimum for that code."
      ),
      wrong_store: L(
        "Ese cupón es de una tienda que no está en tu carrito.",
        "That coupon is for a store that isn't in your bag."
      ),
    },
    otherAddress: L(
      "Otra dirección (la escribo en la página de pago)",
      "Another address (I'll enter it on the payment page)"
    ),
    manageAddresses: L("Administrar mis direcciones", "Manage my addresses"),
    emailRequired: L(
      "Escribe tu correo para mostrarte tu pedido.",
      "Enter your email so we can show your order."
    ),
    addressRequired: L(
      "Completa la dirección de envío.",
      "Complete the shipping address."
    ),
    recipient: L("Quién recibe", "Recipient"),
    line1: L("Calle y número", "Street and number"),
    line2: L("Interior, referencias (opcional)", "Apartment, reference (optional)"),
    city: L("Ciudad", "City"),
    state: L("Estado", "State"),
    postal: L("Código postal", "Postal code"),
    sampleData: L(
      "Usa datos de ejemplo: en realidad no se envía nada.",
      "Use sample data: nothing is really shipped."
    ),
    addressAtStripe: L(
      "Escribirás tu dirección en la página de pago de Stripe.",
      "You'll enter your address on Stripe's payment page."
    ),
    standard: L("Envío estándar", "Standard shipping"),
    // Fecha estimada falsa hasta calcularla por tienda
    empty: L("Tu carrito está vacío.", "Your bag is empty."),
    browse: L("Ver productos", "Browse products"),
  };

  function goToReview() {
    if (demoPayments && !signedIn && !email.trim()) {
      toast.error(t.emailRequired);
      return;
    }
    if (demoPayments && addressId === null && !demoComplete) {
      toast.error(t.addressRequired);
      return;
    }
    setStep(2);
  }

  async function handleApplyPromo() {
    if (!promoInput.trim()) return;
    setPromoChecking(true);
    try {
      const result = await previewPromoCode(
        promoInput.trim(),
        items.map((item) => ({ vendorId: item.vendorId ?? null, amountMxnCents: item.unitPriceMxnCents * item.quantity }))
      );
      if (result.valid) {
        setAppliedPromo({ code: promoInput.trim().toUpperCase(), discountMxnCents: result.discountCents });
        toast.success(t.promoApplied);
      } else {
        setAppliedPromo(null);
        toast.error(t.promoErrors[result.reason as keyof typeof t.promoErrors] ?? t.promoInvalid);
      }
    } finally {
      setPromoChecking(false);
    }
  }

  async function handlePay() {
    setLoading(true);
    try {
      await createCheckoutSession({
        items: items.map((item) => ({ variantId: item.variantId, quantity: item.quantity })),
        locale,
        email,
        currency,
        promoCode: appliedPromo?.code,
        addressId: addressId ?? undefined,
        demoAddress: demoPayments && addressId === null ? demoAddr : undefined,
      });
    } catch (error) {
      // La redirección a la confirmación llega como excepción: no es un fallo.
      unstable_rethrow(error);
      setLoading(false);
      toast.error(
        error instanceof Error ? error.message : L("No se pudo iniciar el pago.", "Couldn't start the payment.")
      );
    }
  }

  if (!hydrated) {
    return <main className="flex-1 px-4 py-8" />;
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-3 px-4 py-24 text-center">
        <p className="text-muted-foreground">{t.empty}</p>
        <Button
          className="mt-2"
          nativeButton={false}
          render={<Link href="/">{t.browse}</Link>}
        />
      </main>
    );
  }

  const renderSummary = (showPromo: boolean) => (
    <div className="rounded-2xl border bg-card p-6">
      <h2 className="text-2xl font-semibold tracking-tight">
        {L("Resumen de tu compra", "Order summary")}
      </h2>
      <p className="mt-3 text-sm text-muted-foreground">
        {units} {unitsLabel} · {groups.length} {sellersLabel}
      </p>

      <div className="mt-4 space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">{t.subtotal}</span>
          <span className="font-medium">{display(subtotal)}</span>
        </div>
        {appliedPromo ? (
          <div className="flex justify-between text-brand-strong">
            <span>
              {t.discount} ({appliedPromo.code})
            </span>
            <span>-{display(discountMxnCents)}</span>
          </div>
        ) : null}
        <div className="flex justify-between">
          <span className="text-muted-foreground">{t.shipping}</span>
          <span>{shippingMxnCents === 0 ? t.free : display(shippingMxnCents)}</span>
        </div>

      </div>

      <div className="mt-5 flex items-end justify-between border-t pt-5">
        <span className="text-xl font-semibold">{t.total}</span>
        <span className="text-3xl font-semibold">{display(totalMxnCents)}</span>
      </div>

      {showPromo ? (
        <Field className="mt-5">
          <FieldLabel htmlFor="checkout-promo">{t.promoLabel}</FieldLabel>
          <div className="flex gap-2">
            <Input
              id="checkout-promo"
              value={promoInput}
              onChange={(event) => setPromoInput(event.target.value)}
              placeholder="BIENVENIDO10"
              disabled={Boolean(appliedPromo)}
            />
            {appliedPromo ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setAppliedPromo(null);
                  setPromoInput("");
                }}
              >
                {t.remove}
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={handleApplyPromo}
                disabled={promoChecking}
              >
                {promoChecking ? t.checking : t.apply}
              </Button>
            )}
          </div>
        </Field>
      ) : null}
    </div>
  );

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-16">
      <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">Checkout</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">
        {step === 1
          ? L("¿Dónde enviamos tu compra?", "Where should we ship your order?")
          : L("Revisa tu compra y paga una sola vez", "Review your order and pay once")}
      </h1>
      {step === 2 ? (
        <p className="mt-2 text-muted-foreground">
          {L(
            `${groups.length} ${sellersLabel}, ${groups.length} ${packagesLabel} y un único cargo de ${display(totalMxnCents)}.`,
            `${groups.length} ${sellersLabel}, ${groups.length} ${packagesLabel} and a single charge of ${display(totalMxnCents)}.`
          )}
        </p>
      ) : null}

      <div className="mt-8">
        <CheckoutStepper
          step={step}
          labels={[
            L("Dirección y envíos", "Address & shipping"),
            L("Revisión y pago", "Review & payment"),
            L("Confirmación", "Confirmation"),
          ]}
        />
      </div>

      <div className="mt-6">
        <DemoBanner locale={locale} simulated={demoPayments} />
      </div>

      <div className="mt-6">
        <CartPriceAlert locale={locale} />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        {step === 1 ? (
          <div className="space-y-8">
            {!signedIn ? (
              <div className="rounded-2xl bg-brand-soft p-5">
                <p className="font-semibold text-brand-strong">
                  {L("Compras como invitado", "You're checking out as a guest")}
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {L(
                    "Si ya tienes cuenta, inicia sesión para usar tus direcciones guardadas. ",
                    "If you have an account, sign in to use your saved addresses. "
                  )}
                  <Link
                    href="/login"
                    className="font-medium text-brand-strong underline underline-offset-4"
                  >
                    {L("Iniciar sesión", "Sign in")}
                  </Link>
                </p>
                <Field className="mt-4">
                  <FieldLabel htmlFor="checkout-email">
                    {L("Correo electrónico", "Email")}
                  </FieldLabel>
                  <Input
                    id="checkout-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="tu@email.com"
                    className="bg-background"
                  />
                </Field>
              </div>
            ) : null}

            <section className="rounded-2xl border bg-card p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-xl font-semibold">
                  {L("Dirección de entrega", "Delivery address")}
                </h2>
                {addressReady ? (
                  <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-strong">
                    {L("Dirección válida", "Address looks good")}
                  </span>
                ) : null}
              </div>

              {addresses.length > 0 ? (
                <fieldset className="mt-4">
                  <div className="grid gap-2">
                    {addresses.map((address) => (
                      <label
                        key={address.id}
                        className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm has-[:checked]:border-primary has-[:checked]:bg-brand-soft/40"
                      >
                        <input
                          type="radio"
                          name="checkout-address"
                          className="mt-1 accent-primary"
                          checked={addressId === address.id}
                          onChange={() => setAddressId(address.id)}
                        />
                        <span>
                          <span className="font-medium">
                            {address.label ? `${address.label} · ` : ""}
                            {address.recipient_name}
                          </span>
                          <span className="block text-muted-foreground">
                            {formatAddressLine(address)}
                          </span>
                        </span>
                      </label>
                    ))}
                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm has-[:checked]:border-primary has-[:checked]:bg-brand-soft/40">
                      <input
                        type="radio"
                        name="checkout-address"
                        className="mt-1 accent-primary"
                        checked={addressId === null}
                        onChange={() => setAddressId(null)}
                      />
                      <span>{t.otherAddress}</span>
                    </label>
                  </div>
                  <Link
                    href="/cuenta/direcciones"
                    className="mt-3 inline-block text-sm font-medium text-brand-strong hover:underline"
                  >
                    {t.manageAddresses}
                  </Link>
                </fieldset>
              ) : null}

              {demoPayments && addressId === null ? (
                <div className="mt-4 grid gap-3">
                  <p className="text-xs text-muted-foreground">{t.sampleData}</p>
                  <Input aria-label={t.recipient} placeholder={t.recipient} maxLength={60} value={demoAddr.recipientName} onChange={(e) => setDemoAddr({ ...demoAddr, recipientName: e.target.value })} />
                  <Input aria-label={t.line1} placeholder={t.line1} maxLength={80} value={demoAddr.line1} onChange={(e) => setDemoAddr({ ...demoAddr, line1: e.target.value })} />
                  <Input aria-label={t.line2} placeholder={t.line2} maxLength={80} value={demoAddr.line2} onChange={(e) => setDemoAddr({ ...demoAddr, line2: e.target.value })} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input aria-label={t.city} placeholder={t.city} maxLength={50} value={demoAddr.city} onChange={(e) => setDemoAddr({ ...demoAddr, city: e.target.value })} />
                    <Input aria-label={t.state} placeholder={t.state} maxLength={50} value={demoAddr.state} onChange={(e) => setDemoAddr({ ...demoAddr, state: e.target.value })} />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <NumericInput kind="integer" aria-label={t.postal} placeholder={t.postal} maxLength={5} value={demoAddr.postalCode} onValueChange={(value) => setDemoAddr({ ...demoAddr, postalCode: value })} />
                    <select
                      aria-label="País"
                      value={demoAddr.country}
                      onChange={() => setDemoAddr({ ...demoAddr, country: "MX" })}
                      className="h-9 rounded-lg border border-input bg-transparent px-2 text-sm dark:bg-input/30"
                    >
                      <option value="MX" className="text-foreground">México</option>
                    </select>
                  </div>
                </div>
              ) : null}

              {!demoPayments && addressId === null ? (
                <p className="mt-4 text-sm text-muted-foreground">{t.addressAtStripe}</p>
              ) : null}
            </section>

            <section>
              <h2 className="text-xl font-semibold">
                {L("Un método de envío para cada tienda", "One shipping method per store")}
              </h2>
              <div className="mt-4 space-y-4">
                {groups.map((group) => (
                  <div key={group.key} className="rounded-2xl border bg-card p-5">
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft font-heading text-xs font-semibold text-brand-strong">
                        {initialsOf(group.name)}
                      </div>
                      <p className="font-semibold text-brand-strong">{group.name}</p>
                    </div>
                    <div className="mt-4 flex items-center gap-3 rounded-xl border-2 border-primary bg-brand-soft/40 p-4">
                      <span className="flex size-4 shrink-0 items-center justify-center rounded-full border-2 border-primary">
                        <span className="size-2 rounded-full bg-primary" />
                      </span>
                      <div>
                        <p className="font-semibold">{t.standard}</p>
                        <p className="text-sm text-muted-foreground">
                          {etaFor(group)} · {shippingFor(group)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                {L(
                  `Costo de envío del pedido: ${shippingText}. Envíos solo a México.`,
                  `Order shipping cost: ${shippingText}. Shipping within Mexico only.`
                )}
              </p>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/carrito"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-12 text-brand-strong"
                )}
              >
                ← {L("Volver al carrito", "Back to bag")}
              </Link>
              <Button size="lg" className="h-12 gap-2" onClick={goToReview}>
                {L("Continuar a revisión y pago", "Continue to review & payment")}
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <section className="rounded-2xl border bg-card p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-xl font-semibold">
                  {L("Dirección de entrega", "Delivery address")}
                </h2>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-sm font-medium text-brand-strong hover:underline"
                >
                  {L("Editar", "Edit")}
                </button>
              </div>
              {addressSummary ? (
                <div className="mt-3 text-sm">
                  <p className="font-medium">{addressSummary.name}</p>
                  <p className="text-muted-foreground">{addressSummary.line}</p>
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">{t.addressAtStripe}</p>
              )}
            </section>

            <section>
              <h2 className="text-xl font-semibold">
                {L("Productos y envíos", "Items & shipping")}
              </h2>
              <div className="mt-4 space-y-4">
                {groups.map((group) => (
                  <div key={group.key} className="rounded-2xl border bg-card">
                    <div className="flex items-center gap-3 border-b p-4">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft font-heading text-xs font-semibold text-brand-strong">
                        {initialsOf(group.name)}
                      </div>
                      <p className="font-semibold text-brand-strong">{group.name}</p>
                    </div>
                    <ul className="divide-y">
                      {group.items.map((item) => (
                        <li key={item.variantId} className="flex gap-4 p-4">
                          <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                            {item.image ? (
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="flex min-w-0 flex-1 items-start justify-between gap-4">
                            <div className="min-w-0">
                              <p className="font-medium">{item.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {[
                                  item.color,
                                  item.size,
                                  `${L("Cantidad", "Qty")}: ${item.quantity}`,
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </p>
                            </div>
                            <p className="font-semibold">
                              {display(item.unitPriceMxnCents * item.quantity)}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                    <div className="mx-4 mb-4 flex items-center justify-between gap-3 rounded-xl bg-background px-4 py-3 text-sm">
                      <span>{t.standard}</span>
                      <span className="text-muted-foreground">
                        {etaFor(group)} · {shippingFor(group)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border bg-card p-6">
              <h2 className="text-xl font-semibold">{L("Método de pago", "Payment method")}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {demoPayments
                  ? L(
                      "Pago simulado: no se hace ningún cargo real. Tu pedido se crea al confirmar.",
                      "Simulated payment: no real charge is made. Your order is created when you confirm."
                    )
                  : L(
                      "Pagarás con tarjeta en la página segura de Stripe. Ahí también se pide la dirección si no elegiste una guardada.",
                      "You'll pay by card on Stripe's secure page. They also ask for the address there if you didn't pick a saved one."
                    )}
              </p>
            </section>

            <Button
              variant="outline"
              size="lg"
              className="h-12 text-brand-strong"
              onClick={() => setStep(1)}
            >
              ← {L("Volver a dirección y envíos", "Back to address & shipping")}
            </Button>
          </div>
        )}

        {/* Columna derecha */}
        <aside className="h-fit space-y-4 lg:sticky lg:top-32">
          {renderSummary(step === 2)}

          {step === 1 ? (
            <div className="rounded-2xl bg-brand-soft p-6">
              <PackageCheck className="size-6 text-brand-strong" />
              <h3 className="mt-3 text-lg font-semibold">
                {groups.length} {storesLabel}, {groups.length} {packagesLabel}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {L(
                  `No tienes que hacer varias compras. En el siguiente paso harás un único pago de ${display(totalMxnCents)}.`,
                  `You don't have to make several purchases. In the next step you'll make a single payment of ${display(totalMxnCents)}.`
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-4 rounded-2xl border bg-card p-6">
              <h3 className="text-lg font-semibold">{L("Antes de confirmar", "Before you confirm")}</h3>
              <label className="flex items-start gap-3 text-sm">
                <Checkbox
                  checked={accepted}
                  onCheckedChange={(value) => setAccepted(Boolean(value))}
                  className="mt-0.5"
                />
                <span>
                  {L(
                    "He revisado la dirección, los métodos de envío y las condiciones de cada vendedor.",
                    "I've reviewed the address, shipping methods and each seller's terms."
                  )}
                </span>
              </label>
              <p className="text-xs text-muted-foreground">
                {L(
                  "Al pagar aceptas las condiciones de compra de Omnara y las políticas aplicables de cada tienda. ",
                  "By paying you accept Omnara's purchase terms and each store's policies. "
                )}
                <Link href="/terminos" className="underline underline-offset-4">
                  {L("Términos", "Terms")}
                </Link>{" "}
                ·{" "}
                <Link href="/privacidad" className="underline underline-offset-4">
                  {L("Privacidad", "Privacy")}
                </Link>
              </p>
              <Button
                size="lg"
                className="h-12 w-full gap-2"
                onClick={handlePay}
                disabled={loading || !accepted}
              >
                <Lock className="size-4" />
                {loading
                  ? demoPayments
                    ? t.placing
                    : t.paying
                  : `${L("Pagar", "Pay")} ${display(totalMxnCents)}`}
              </Button>
              <p className="text-xs text-muted-foreground">
                {L(
                  "Un solo pago. No se cobra nada hasta que lo confirmes.",
                  "One payment. Nothing is charged until you confirm."
                )}
              </p>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}