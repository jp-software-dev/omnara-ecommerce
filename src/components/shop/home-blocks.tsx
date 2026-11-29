import {
    ArrowRight,
    Backpack,
    Bike,
    Footprints,
    Headphones,
    Heart,
    Shirt,
    Sofa,
    Star,
    type LucideIcon,
  } from "lucide-react";
  import { Link } from "@/i18n/navigation";
  import { cn } from "@/lib/utils";
  import type { MockProduct, MockStore } from "@/lib/mock/home-mock";
  
  const mxn = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  });
  
  export const CATEGORY_ICONS: Record<string, LucideIcon> = {
    sofa: Sofa,
    headphones: Headphones,
    shirt: Shirt,
    footprints: Footprints,
    backpack: Backpack,
    bike: Bike,
  };
  
  // Se reemplaza por <Image> cuando pongamos las fotos.
  export function ImagePlaceholder({ className }: { className?: string }) {
    return (
      <div
        aria-hidden
        className={cn("bg-gradient-to-br from-muted to-muted/40", className)}
      />
    );
  }
  
  export function SectionHeader({
    title,
    subtitle,
    href,
    linkLabel,
  }: {
    title: string;
    subtitle?: string;
    href?: string;
    linkLabel?: string;
  }) {
    return (
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
        </div>
        {href && linkLabel ? (
          <Link
            href={href}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-brand-strong hover:underline"
          >
            {linkLabel}
            <ArrowRight className="size-4" />
          </Link>
        ) : null}
      </div>
    );
  }
  
  export function MockProductCard({ product }: { product: MockProduct }) {
    return (
      <Link
        href="/buscar"
        className="group flex flex-col gap-3 rounded-2xl border bg-card p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-foreground/5"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
          <ImagePlaceholder className="size-full" />
          {product.badge ? (
            <span className="absolute top-2 left-2 rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-strong">
              {product.badge}
            </span>
          ) : null}
          <span className="absolute top-2 right-2 flex size-9 items-center justify-center rounded-full bg-background/80 backdrop-blur">
            <Heart className="size-4" />
          </span>
        </div>
        <div className="space-y-1 px-1 pb-1">
          <p className="text-xs text-muted-foreground">{product.condition}</p>
          <p className="leading-snug font-semibold">{product.name}</p>
          <p className="text-sm text-brand-strong">{product.seller}</p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="size-3 fill-current" />
            {product.rating.toFixed(1).replace(".", ",")} ({product.reviews}) · Producto
          </p>
          <p className="pt-1 text-xl font-semibold">{mxn.format(product.priceMxn)}</p>
        </div>
      </Link>
    );
  }
  
  export function StoreCard({ store }: { store: MockStore }) {
    return (
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
        <div className="flex items-start gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-soft font-heading font-semibold text-brand-strong">
            {store.initials}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-brand-strong">{store.name}</p>
            <p className="text-xs text-muted-foreground">{store.type}</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <Star className="size-3 fill-current" />
              {store.rating.toFixed(1).replace(".", ",")} · {store.reviews} opiniones · {store.city}
            </p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">{store.description}</p>
        <Link
          href="/negocios"
          className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-brand-strong hover:underline"
        >
          Visitar tienda
          <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }