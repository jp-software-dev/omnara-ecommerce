"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProductLightbox } from "@/components/shop/product-lightbox";

type GalleryImage = { url: string; position: number; alt_text: string | null };

export function ProductGallery({
  images,
  productName,
  badge,
}: {
  images: GalleryImage[];
  productName: string;
  badge?: string;
}) {
  const sorted = [...images].sort((a, b) => a.position - b.position);
  const en = useLocale() === "en";
  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const current = sorted[active];
  const total = sorted.length;

  function goPrev() {
    setActive((i) => (i - 1 + total) % total);
  }
  function goNext() {
    setActive((i) => (i + 1) % total);
  }

  useEffect(() => {
    if (lightboxOpen || total <= 1) return;
    function handleKeydown(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") goPrev();
      if (event.key === "ArrowRight") goNext();
    }
    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxOpen, total]);

  return (
    <div className="space-y-3">
      <div className="group tilt-3d relative aspect-square overflow-hidden rounded-2xl bg-muted">
        {current ? (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={en ? `Zoom image of ${productName}` : `Ampliar imagen de ${productName}`}
            className="absolute inset-0 size-full cursor-zoom-in"
          >
            <Image
              key={current.url}
              src={current.url}
              alt={current.alt_text ?? productName}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              loading="eager"
              fetchPriority="high"
              className="curtain-in object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </button>
        ) : null}

        {badge ? (
          <span className="pointer-events-none absolute top-4 left-4 rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-strong">
            {badge}
          </span>
        ) : null}

        <div className="pointer-events-none absolute right-4 bottom-4 flex size-10 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur">
          <Expand className="size-4" />
        </div>

        {total > 1 ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label={en ? "Previous image" : "Imagen anterior"}
              className="absolute top-1/2 left-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-background/85 text-foreground opacity-0 shadow-md backdrop-blur transition-opacity duration-200 group-hover:opacity-100"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={en ? "Next image" : "Siguiente imagen"}
              className="absolute top-1/2 right-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-background/85 text-foreground opacity-0 shadow-md backdrop-blur transition-opacity duration-200 group-hover:opacity-100"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        ) : null}
      </div>

      {total > 1 ? (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {sorted.map((image, index) => (
            <button
              key={image.url}
              type="button"
              onClick={() => setActive(index)}
              onMouseEnter={() => setActive(index)}
              aria-label={`${productName} — ${en ? "view" : "vista"} ${index + 1}`}
              aria-current={index === active}
              className={cn(
                "relative size-20 shrink-0 overflow-hidden rounded-xl border-2 bg-muted transition-all sm:size-24",
                index === active
                  ? "border-primary"
                  : "border-transparent opacity-75 hover:opacity-100"
              )}
            >
              <Image src={image.url} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      {total > 0 ? (
        <p className="text-xs text-muted-foreground">
          {total}{" "}
          {en
            ? `${total === 1 ? "photo" : "photos"} · Colors may look slightly different on your screen.`
            : `${total === 1 ? "fotografía" : "fotografías"} · El color puede variar ligeramente según tu pantalla.`}
        </p>
      ) : null}

      {lightboxOpen ? (
        <ProductLightbox
          images={sorted}
          index={active}
          productName={productName}
          onClose={() => setLightboxOpen(false)}
          onNavigate={setActive}
        />
      ) : null}
    </div>
  );
}