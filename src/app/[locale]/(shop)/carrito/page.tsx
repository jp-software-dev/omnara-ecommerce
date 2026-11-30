"use client";

import { use, useMemo } from "react";
import Image from "next/image";
import { Info, Lock, Minus, Plus, ShieldCheck, ShoppingBag } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { CartPriceAlert } from "@/components/shop/cart-price-alert";
import { formatPrice, convertToUsd } from "@/lib/format";
import { useCurrencyStore } from "@/stores/currency-store";
import {
  cartItemCount,
  cartSubtotalMxnCents,
  useCartHydrated,
  useCartStore,
  type CartItem,
} from "@/stores/cart-store";

const OFFICIAL_KEY = "__omnara";

const initialsOf = (name: string) =>
  name
    .split(/[\s·]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

type Group = { key: string; name: string; slug: string | null; items: CartItem[] };

export default function CartPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  const es = locale !== "en";
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const currency = useCurrencyStore((state) => state.currency);
  const usdExchangeRate = useCurrencyStore((state) => state.usdExchangeRate);
  const display = (mxnCents: number) =>
    formatPrice(
      currency === "USD" ? convertToUsd(mxnCents, usdExchangeRate) : mxnCents,
      currency,
      locale
    );

  // Avoids a hydration flash: localStorage isn't available on the server.
  const hydrated = useCartHydrated();

  const officialName = es ? "Omnara · Tienda oficial" : "Omnara · Official store";

  // Agrupa los artículos por vendedor. Los que se agregaron antes de guardar
  // el vendedor caen en la tienda oficial.
  const groups = useMemo(() => {
    const map = new Map<string, Group>();
    for (const item of items) {
      const key = item.sellerSlug ?? OFFICIAL_KEY;
      const existing = map.get(key);
      if (existing) {
        existing.items.push(item);
      } else {
        map.set(key, {
          key,
          name: item.sellerName ?? officialName,
          slug: item.sellerSlug ?? null,
          items: [item],
        });
      }
    }
    return [...map.values()];
  }, [items, officialName]);

  const subtotal = cartSubtotalMxnCents(items);
  const units = cartItemCount(items);

  const t = {
    eyebrow: es ? "Tu compra" : "Your order",
    title: es ? "Tu carrito" : "Your bag",
    summaryLine: es
      ? `${units} ${units === 1 ? "producto" : "productos"} de ${groups.length} ${
          groups.length === 1 ? "vendedor" : "vendedores"
        }. Revisa cada grupo antes de continuar.`
      : `${units} ${units === 1 ? "item" : "items"} from ${groups.length} ${
          groups.length === 1 ? "seller" : "sellers"
        }. Review each group before continuing.`,
    keepShopping: es ? "Seguir comprando" : "Keep shopping",
    separateTitle: es ? "Recibirás envíos separados" : "You'll get separate shipments",
    separateText: es
      ? "Cada tienda prepara su propio paquete. Los costos, plazos y devoluciones se aplican por vendedor, aunque pagues una sola vez."
      : "Each store prepares its own package. Costs, timing and returns apply per seller, even though you pay once.",
    empty: es ? "Tu carrito está vacío" : "Your bag is empty",
    emptyHint: es
      ? "Explora el catálogo para encontrar algo que te guste."
      : "Explore the catalog to find something you like.",
    browse: es ? "Ver productos" : "Browse products",
    verified: es ? "Profesional · Datos verificados" : "Professional · Verified data",
    condition: es ? "Nuevo" : "New",
    available: (n: number, color: string | null) =>
      es
        ? `${n} ${n === 1 ? "unidad disponible" : "unidades disponibles"}${color ? ` en ${color}` : ""}`
        : `${n} ${n === 1 ? "unit" : "units"} available${color ? ` in ${color}` : ""}`,
    remove: es ? "Eliminar" : "Remove",
    perUnit: es ? "c/u" : "each",
    shipping: es ? "Envío estándar" : "Standard shipping",
    shippingLater: es ? "Se calcula al pagar" : "Calculated at checkout",
    couponTitle: es ? "Cupón de Omnara" : "Omnara coupon",
    couponText: es
      ? "Descuento de plataforma. No es un cupón de las tiendas. Podrás ingresar tu código en el siguiente paso."
      : "Platform discount. Not a store coupon. You'll be able to enter your code in the next step.",
    summary: es ? "Resumen de tu compra" : "Order summary",
    products: es ? "Productos" : "Items",
    shippingFor: (name: string) => (es ? `Envío · ${name}` : `Shipping · ${name}`),
    total: "Total",
    totalNote: es
      ? "Sin envío. El envío de cada tienda se suma en el checkout."
      : "Excludes shipping. Each store's shipping is added at checkout.",
    checkout: es ? "Continuar al checkout" : "Continue to checkout",
    onePayment: es
      ? `Un solo pago. Recibirás ${groups.length} ${groups.length === 1 ? "envío" : "envíos separados"}.`
      : `One payment. You'll get ${groups.length} ${groups.length === 1 ? "shipment" : "separate shipments"}.`,
    clearTitle: es ? "Todo claro antes de pagar" : "Everything clear before paying",
    clearText: es
      ? "En el siguiente paso confirmarás dirección, cobertura y método de envío para cada tienda."
      : "In the next step you'll confirm address, coverage and shipping method for each store.",
    noReserve: es
      ? "Los productos no se reservan hasta que el pago se confirme."
      : "Items aren't reserved until payment is confirmed.",
  };

  function handleCheckout() {
    router.push("/checkout");
  }

  if (!hydrated) {
    return <main className="flex-1 px-4 py-8" />;
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-3 px-4 py-24 text-center">
        <ShoppingBag className="size-10 text-muted-foreground" />
        <h1 className="text-xl font-semibold">{t.empty}</h1>
        <p className="text-muted-foreground">{t.emptyHint}</p>
        <Button
          className="mt-2"
          nativeButton={false}
          render={<Link href="/">{t.browse}</Link>}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-16">
      {/* Encabezado */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">
            {t.eyebrow}
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">{t.title}</h1>
          <p className="mt-2 text-muted-foreground">{t.summaryLine}</p>
        </div>
        <Link href="/" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "text-brand-strong")}>
          {t.keepShopping}
        </Link>
      </div>

      <div className="mt-6">
        <CartPriceAlert locale={locale} />
      </div>

      {groups.length > 1 ? (
        <div className="mt-6 flex gap-3 rounded-2xl bg-brand-soft p-5">
          <Info className="mt-0.5 size-5 shrink-0 text-brand-strong" />
          <div>
            <p className="font-semibold text-brand-strong">{t.separateTitle}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{t.separateText}</p>
          </div>
        </div>
      ) : null}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Grupos por vendedor */}
        <div className="space-y-6">
          {groups.map((group) => (
            <section key={group.key} className="rounded-2xl border bg-card">
              <div className="flex items-center gap-3 border-b p-5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft font-heading text-sm font-semibold text-brand-strong">
                  {initialsOf(group.name)}
                </div>
                <div className="min-w-0">
                  {group.slug ? (
                    <Link
                      href={`/negocio/${group.slug}`}
                      className="font-semibold text-brand-strong hover:underline"
                    >
                      {group.name}
                    </Link>
                  ) : (
                    <p className="font-semibold text-brand-strong">{group.name}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{t.verified}</p>
                </div>
              </div>

              <ul className="divide-y">
                {group.items.map((item) => (
                  <li key={item.variantId} className="flex gap-4 p-5">
                    <Link
                      href={`/producto/${item.productSlug}`}
                      className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-28"
                    >
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="112px"
                          className="object-cover"
                        />
                      ) : null}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <Link
                            href={`/producto/${item.productSlug}`}
                            className="font-semibold hover:underline"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-0.5 text-sm text-muted-foreground">
                            {[item.color, item.size, t.condition].filter(Boolean).join(" · ")}
                          </p>
                          <p className="mt-1 text-sm text-brand-strong">
                            {t.available(item.stockQuantity, item.color)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold">
                            {display(item.unitPriceMxnCents * item.quantity)}
                          </p>
                          {item.quantity > 1 ? (
                            <p className="text-xs text-muted-foreground">
                              {display(item.unitPriceMxnCents)} {t.perUnit}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="flex items-center rounded-lg border">
                          <button
                            type="button"
                            aria-label="-"
                            className="flex size-10 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                            disabled={item.quantity <= 1}
                            onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="+"
                            className="flex size-10 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                            disabled={item.quantity >= item.stockQuantity}
                            onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          className="text-sm text-muted-foreground hover:text-destructive"
                          onClick={() => removeItem(item.variantId)}
                        >
                          {t.remove}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* El monto real lo calcula el checkout */}
              <div className="mx-5 mb-5 flex items-center justify-between gap-3 rounded-xl bg-background px-4 py-3 text-sm">
                <span>{t.shipping}</span>
                <span className="text-muted-foreground">{t.shippingLater}</span>
              </div>
            </section>
          ))}

          <section className="rounded-2xl border bg-card p-5">
            <h2 className="text-lg font-semibold">{t.couponTitle}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t.couponText}</p>
          </section>
        </div>

        {/* Resumen */}
        <aside className="h-fit space-y-4 lg:sticky lg:top-32">
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="text-2xl font-semibold tracking-tight">{t.summary}</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              {units} {units === 1 ? (es ? "producto" : "item") : es ? "productos" : "items"} ·{" "}
              {groups.length} {groups.length === 1 ? (es ? "vendedor" : "seller") : es ? "vendedores" : "sellers"}
            </p>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t.products}</span>
                <span className="font-medium">{display(subtotal)}</span>
              </div>
              {groups.map((group) => (
                <div key={group.key} className="flex justify-between gap-3">
                  <span className="truncate text-muted-foreground">{t.shippingFor(group.name)}</span>
                  <span className="shrink-0 text-muted-foreground">{t.shippingLater}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-end justify-between border-t pt-5">
              <span className="text-xl font-semibold">{t.total}</span>
              <span className="text-3xl font-semibold">{display(subtotal)}</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{t.totalNote}</p>

            <Button size="lg" className="mt-5 h-12 w-full gap-2" onClick={handleCheckout}>
              <Lock className="size-4" />
              {t.checkout}
            </Button>
            <p className="mt-3 text-xs text-muted-foreground">{t.onePayment}</p>
          </div>

          <div className="rounded-2xl bg-brand-soft p-6">
            <ShieldCheck className="size-6 text-brand-strong" />
            <h3 className="mt-3 text-lg font-semibold">{t.clearTitle}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{t.clearText}</p>
          </div>

          <p className="text-xs text-muted-foreground">{t.noReserve}</p>
        </aside>
      </div>
    </main>
  );
}