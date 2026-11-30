import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function CheckoutStepper({
  step,
  labels,
}: {
  step: 1 | 2 | 3;
  labels: [string, string, string];
}) {
  return (
    <ol className="flex items-center gap-3 sm:gap-4">
      {labels.map((label, index) => {
        const n = index + 1;
        const done = n < step;
        const active = n === step;
        return (
          <li key={label} className="flex flex-1 items-center gap-3 last:flex-none">
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                done || active
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {done ? <Check className="size-4" /> : n}
            </span>
            <span
              className={cn(
                "hidden text-sm sm:inline",
                active ? "font-semibold text-brand-strong" : "text-muted-foreground"
              )}
            >
              {label}
            </span>
            {n < 3 ? <span className="h-px flex-1 bg-border" /> : null}
          </li>
        );
      })}
    </ol>
  );
}