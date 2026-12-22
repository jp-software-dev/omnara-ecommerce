import { Star } from "lucide-react";

type Review = {
  id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  is_verified_purchase: boolean;
  created_at: string;
  profiles: { full_name: string | null } | null;
};

function Stars({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div role="img" className={`flex gap-0.5 text-primary ${className}`} aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`size-4 ${n <= Math.round(value) ? "fill-current" : "opacity-30"}`}
        />
      ))}
    </div>
  );
}

function displayName(fullName: string | null | undefined, fallback: string) {
  if (!fullName) return fallback;
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}

export function ProductReviews({ reviews, locale }: { reviews: Review[]; locale: string }) {
  const es = locale !== "en";
  const t = {
    empty: es ? "Todavía no hay reseñas." : "No reviews yet.",
    verified: es ? "Compra verificada" : "Verified purchase",
    anonymous: es ? "Anónimo" : "Anonymous",
    buyers: es ? "opiniones de compradores" : "buyer reviews",
    seeMore: (n: number) =>
      es ? `Ver las ${n} opiniones restantes` : `See the other ${n} reviews`,
  };

  if (reviews.length === 0) {
    return (
      <p className="rounded-2xl border bg-card p-5 text-sm text-muted-foreground">{t.empty}</p>
    );
  }

  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  const visible = reviews.slice(0, 4);
  const rest = reviews.slice(4);

  const renderCard = (review: Review) => (
    <li key={review.id} className="flex flex-col gap-2 rounded-2xl border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium">{displayName(review.profiles?.full_name, t.anonymous)}</p>
        <Stars value={review.rating} />
      </div>
      {review.title ? <p className="font-semibold">{review.title}</p> : null}
      {review.comment ? (
        <p className="text-sm text-muted-foreground">{review.comment}</p>
      ) : null}
      <p className="mt-auto pt-2 text-xs text-brand-strong">
        {review.is_verified_purchase ? `${t.verified} · ` : ""}
        {new Date(review.created_at).toLocaleDateString(es ? "es-MX" : "en-US", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}
      </p>
    </li>
  );

  return (
    <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
      <div className="h-fit rounded-2xl border bg-card p-6">
        <p className="font-heading text-5xl font-semibold text-brand-strong">
          {average.toFixed(1).replace(".", ",")}
          <span className="ml-1 text-lg font-normal text-muted-foreground">/ 5</span>
        </p>
        <Stars value={average} className="mt-3" />
        <p className="mt-3 text-sm text-muted-foreground">
          {reviews.length} {t.buyers}
        </p>
      </div>

      <div>
        <ul className="grid gap-4 md:grid-cols-2">{visible.map(renderCard)}</ul>
        {rest.length > 0 ? (
          <details className="mt-4">
            <summary className="cursor-pointer list-none text-sm font-medium text-brand-strong hover:underline">
              {t.seeMore(rest.length)}
            </summary>
            <ul className="mt-4 grid gap-4 md:grid-cols-2">{rest.map(renderCard)}</ul>
          </details>
        ) : null}
      </div>
    </div>
  );
}