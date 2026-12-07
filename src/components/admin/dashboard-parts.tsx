import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SampleTag({ label = "Ejemplo" }: { label?: string }) {
  return (
    <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
      {label}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{title}</h1>
        {subtitle ? <p className="mt-2 text-muted-foreground">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  note,
  sample,
}: {
  label: string;
  value: string | number;
  note?: string;
  sample?: boolean;
}) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
      <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
        {note}
        {sample ? <SampleTag /> : null}
      </p>
    </div>
  );
}

export function Panel({
  title,
  subtitle,
  action,
  sample,
  className,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  sample?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("rounded-2xl border bg-card p-6", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            {title}
            {sample ? <SampleTag /> : null}
          </h2>
          {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Gráfica de línea sencilla (SVG); sin librerías. */
export function SalesChart({ points, labels }: { points: number[]; labels: string[] }) {
  const w = 600;
  const h = 180;
  const pad = 8;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const x = (i: number) => pad + (i * (w - pad * 2)) / (points.length - 1);
  const y = (v: number) => h - pad - ((v - min) / (max - min || 1)) * (h - pad * 2);
  const line = points
    .map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)
    .join(" ");
  const area = `${line} L${x(points.length - 1).toFixed(1)} ${h} L${x(0).toFixed(1)} ${h} Z`;

  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-44 w-full text-primary" role="img" aria-label="Gráfica de ventas">
        <path d={area} fill="currentColor" opacity="0.12" />
        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        {labels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </div>
  );
}
/** Card that holds an admin table: Nexo card look, horizontal scroll on small screens. */
export function TableCard({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("overflow-hidden rounded-2xl border bg-card", className)}>{children}</div>;
}

/** Empty state for admin lists: centred icon and message inside a card. */
export function EmptyState({
  icon,
  children,
  className,
}: {
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-2xl border bg-card p-10 text-center text-muted-foreground",
        className
      )}
    >
      {icon}
      <div className="text-sm">{children}</div>
    </div>
  );
}
