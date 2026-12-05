"use client";

import { useMemo, useState } from "react";
import { Check, Hourglass, Minus, Plus, ShoppingBag } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { cartItemCount, useCartStore } from "@/stores/cart-store";
import { AddToCartModal } from "@/components/shop/add-to-cart-modal";
import { SizeGuideModal } from "@/components/shop/size-guide-modal";
import { WishlistButton } from "@/components/shop/wishlist-button";
import { getColorSwatch } from "@/lib/color-swatches";
import { CLOTHING_SIZES, FOOTWEAR_SIZES } from "@/lib/size-charts";

type Variant = {
  id: string;
  size: string | null;
  color: string | null;
  stock_quantity: number;
  low_stock_threshold: number;
};

type Seller = { name: string; slug: string | null; initials: string; label: string };

type Policy = {
  city: string | null;
  prepDays: string;
  /** Costo de envío propio de la tienda; null = se calcula al pagar. */
  shippingCents: number | null;
  returnDays: number;
  sellerPaysReturn: boolean;
};

export function ProductActions({
  variants,
  locale,
  productId,
  productSlug,
  productName,
  productImage,
  unitPriceMxnCents,
  categorySlug,
  condition,
  vendorId,
  seller,
  policy,
  sellerRating,
}: {
  variants: Variant[];
  locale: string;
  productId: string;
  productSlug: string;
  productName: string;
  productImage: string | null;
  unitPriceMxnCents: number;
  categorySlug?: string | null;
  /** "new" o "used". */
  condition: string;
  /** Id del dueño de la tienda (null: lo vende Omnara). Sirve para calcular el envío por vendedor. */
  vendorId: string | null;
  seller: Seller;
  policy: Policy;
  sellerRating?: React.ReactNode;
}) {
  const es = locale !== "en";
  const isFootwear = categorySlug === "calzado";

  // Show the full canonical size range (matching real footwear/apparel
  // retailers) rather than only the sizes this product happens to have
  // variants for — anything without a matching variant renders disabled
  // instead of being omitted, so shoppers see the whole range a product
  // line comes in, not just what's currently stocked.
  const hasSizeVariants = variants.some((v) => v.size !== null);
  const sizes = useMemo(
    () => (hasSizeVariants ? (isFootwear ? [...FOOTWEAR_SIZES] : [...CLOTHING_SIZES]) : []),
    [hasSizeVariants, isFootwear]
  );
  const colors = useMemo(
    () => [...new Set(variants.map((v) => v.color).filter((c): c is string => Boolean(c)))],
    [variants]
  );

  const [selectedSize, setSelectedSize] = useState<string | null>(
    () => variants.find((v) => v.size !== null)?.size ?? null
  );
  const [selectedColor, setSelectedColor] = useState<string | null>(colors[0] ?? null);
  const [quantity, setQuantity] = useState(1);

  const sizeStock = useMemo(() => {
    const map = new Map<string, number>();
    for (const size of sizes) {
      const variant = variants.find(
        (v) => v.size === size && (selectedColor ? v.color === selectedColor : true)
      );
      map.set(size, variant?.stock_quantity ?? 0);
    }
    return map;
  }, [sizes, variants, selectedColor]);

  const selectedVariant = useMemo(
    () =>
      variants.find(
        (v) =>
          (selectedSize ? v.size === selectedSize : v.size === null) &&
          (selectedColor ? v.color === selectedColor : v.color === null)
      ) ?? variants[0],
    [variants, selectedSize, selectedColor]
  );

  const stock = selectedVariant?.stock_quantity ?? 0;
  const outOfStock = !selectedVariant || stock === 0;
  const lowStock =
    selectedVariant && stock > 0 && stock <= selectedVariant.low_stock_threshold;
  const qty = Math.min(quantity, Math.max(1, stock));

  const addItem = useCartStore((state) => state.addItem);
  const cartItems = useCartStore((state) => state.items);
  const [justAdded, setJustAdded] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  function handleAddToCart() {
    if (!selectedVariant || outOfStock) return;

    addItem(
      {
        variantId: selectedVariant.id,
        productSlug,
        name: productName,
        image: productImage,
        size: selectedVariant.size,
        color: selectedVariant.color,
        unitPriceMxnCents,
        stockQuantity: selectedVariant.stock_quantity,
        vendorId,
        sellerName: seller.name,
        sellerSlug: seller.slug,
        sellerLabel: seller.label,
        condition,
      },
      qty
    );

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
    setConfirmOpen(true);
  }

  const sizeButton = (size: string, className: string) => {
    const available = (sizeStock.get(size) ?? 0) > 0;
    const selected = selectedSize === size;
    return (
      <button
        key={size}
        type="button"
        disabled={!available}
        onClick={() => setSelectedSize(size)}
        aria-pressed={selected}
        aria-label={available ? size : `${size} — ${es ? "agotado" : "out of stock"}`}
        className={cn(
          "rounded-lg border text-sm font-medium transition-[border-color,color] duration-(--duration-fast) ease-(--ease-functional)",
          className,
          available
            ? selected
              ? "border-2 border-primary"
              : "border-border hover:border-foreground/60"
            : "cursor-not-allowed border-border/50 text-muted-foreground/50 line-through"
        )}
      >
        {size}
      </button>
    );
  };

  return (
    <div className="space-y-5">
      {colors.length > 0 ? (
        <div>
          <p className="mb-3 text-sm font-medium">
            Color{selectedColor ? `: ${selectedColor}` : ""}
          </p>
          <div className="flex flex-wrap gap-3">
            {colors.map((color) => {
              const selected = selectedColor === color;
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  aria-pressed={selected}
                  aria-label={color}
                  title={color}
                  className={cn(
                    "size-11 rounded-full border-2 p-0.5 transition-[border-color] duration-(--duration-fast) ease-(--ease-functional)",
                    selected ? "border-primary" : "border-transparent hover:border-border"
                  )}
                >
                  <span
                    className="block size-full rounded-full ring-1 ring-border"
                    style={{ backgroundColor: getColorSwatch(color) }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {outOfStock ? (
        <p className="text-sm font-medium text-destructive">{es ? "Agotado" : "Out of stock"}</p>
      ) : lowStock ? (
        <p className="flex items-center gap-1.5 text-sm font-medium text-amber-600 dark:text-amber-500">
          <Hourglass className="size-4" />
          {es ? `Solo quedan ${stock} disponibles` : `Only ${stock} left in stock`}
        </p>
      ) : (
        <p className="flex items-center gap-1.5 text-sm text-brand-strong">
          <Check className="size-4" />
          {es ? "En stock" : "In stock"}: {stock} {es ? "unidades" : "units"}
          {selectedColor ? ` ${es ? "en" : "in"} ${selectedColor}` : ""}
        </p>
      )}

      {sizes.length > 0 ? (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium">
              {es ? "Talla" : "Size"}
              {isFootwear && selectedSize ? (
                <span className="ml-1.5 font-normal text-muted-foreground">
                  {es ? "· seleccionada: " : "· selected: "}
                  {selectedSize}
                </span>
              ) : null}
            </p>
            <SizeGuideModal categorySlug={categorySlug} locale={locale} />
          </div>
          {isFootwear ? (
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
              {sizes.map((size) => sizeButton(size, "h-11"))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {sizes.map((size) => sizeButton(size, "size-10"))}
            </div>
          )}
        </div>
      ) : null}

      {/* Tarjeta de compra */}
      <div className="space-y-4 rounded-2xl border bg-card p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft font-heading text-sm font-semibold text-brand-strong">
            {seller.initials}
          </div>
          <div className="min-w-0">
            {seller.slug ? (
              <Link
                href={`/negocio/${seller.slug}`}
                className="font-semibold text-brand-strong hover:underline"
              >
                {seller.name}
              </Link>
            ) : (
              <p className="font-semibold text-brand-strong">{seller.name}</p>
            )}
            <p className="text-xs text-muted-foreground">{seller.label}</p>
          </div>
        </div>

        {sellerRating ? (
          <div className="text-sm">
            <span className="text-muted-foreground">
              {es ? "Reputación del vendedor: " : "Seller reputation: "}
            </span>
            {sellerRating}
          </div>
        ) : null}

        <div className="space-y-1.5 text-sm">
          <p>
            {policy.shippingCents === null
              ? es
                ? "Envío estándar: el costo se calcula al pagar."
                : "Standard shipping: cost calculated at checkout."
              : `${es ? "Envío estándar" : "Standard shipping"}: ${formatPrice(policy.shippingCents, "MXN", locale)}`}
          </p>
          <p className="text-muted-foreground">
            {es
              ? `Sale${policy.city ? ` de ${policy.city}` : ""} en ${policy.prepDays} días hábiles.`
              : `Ships${policy.city ? ` from ${policy.city}` : ""} in ${policy.prepDays} business days.`}
          </p>
          <p className="text-muted-foreground">
            {es
              ? `Devolución en ${policy.returnDays} días. ${
                  policy.sellerPaysReturn
                    ? "Retorno a cargo del vendedor."
                    : "Retorno a cargo del comprador por desistimiento."
                }`
              : `Returns within ${policy.returnDays} days. ${
                  policy.sellerPaysReturn
                    ? "Return shipping paid by the seller."
                    : "Return shipping paid by the buyer when withdrawing."
                }`}
          </p>
        </div>

        <div className="flex items-stretch gap-3">
          <div className="flex h-12 items-center rounded-lg border">
            <button
              type="button"
              onClick={() => setQuantity(Math.max(1, qty - 1))}
              disabled={qty <= 1}
              aria-label={es ? "Menos" : "Less"}
              className="flex h-full w-10 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
            >
              <Minus className="size-4" />
            </button>
            <span className="w-6 text-center text-sm font-medium">{qty}</span>
            <button
              type="button"
              onClick={() => setQuantity(Math.min(stock, qty + 1))}
              disabled={qty >= stock}
              aria-label={es ? "Más" : "More"}
              className="flex h-full w-10 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
            >
              <Plus className="size-4" />
            </button>
          </div>

          <Button
            size="lg"
            className={cn(
              "h-12 flex-1 transition-colors duration-200",
              justAdded && "bg-green-600 hover:bg-green-600"
            )}
            disabled={outOfStock}
            onClick={handleAddToCart}
          >
            {justAdded ? (
              <span className="flex items-center gap-1.5">
                <Check className="size-4" />
                {es ? "Añadido" : "Added"}
              </span>
            ) : outOfStock ? (
              es ? "Agotado" : "Out of stock"
            ) : (
              <span className="flex items-center gap-2">
                <ShoppingBag className="size-4" />
                {es ? "Añadir al carrito" : "Add to bag"}
              </span>
            )}
          </Button>

          <WishlistButton productId={productId} locale={locale} variant="button" />
        </div>

        <p className="text-xs text-muted-foreground">
          {es ? "Vendido y enviado por" : "Sold and shipped by"} {seller.name}.{" "}
          {es ? "Pago gestionado por Omnara." : "Payment handled by Omnara."}
        </p>
      </div>

      {selectedVariant ? (
        <AddToCartModal
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          locale={locale}
          productName={productName}
          productImage={productImage}
          size={selectedVariant.size}
          color={selectedVariant.color}
          unitPriceMxnCents={unitPriceMxnCents}
          cartItemCount={cartItemCount(cartItems)}
        />
      ) : null}
    </div>
  );
}