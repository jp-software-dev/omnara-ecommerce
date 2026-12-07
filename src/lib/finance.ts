/** Pure helpers for the seller and admin dashboards (no I/O, easy to test). */

export type DailySale = { day: string; cents: number };

export function totalCents(days: DailySale[]): number {
  return days.reduce((sum, d) => sum + d.cents, 0);
}

const PRIORITY_RANK: Record<string, number> = { high: 0, medium: 1, low: 2 };

/** Highest priority first; ties keep their incoming order (already sorted by due date). */
export function sortByPriority<T extends { priority: string }>(rows: T[]): T[] {
  return [...rows].sort(
    (a, b) => (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1)
  );
}
