// Estimated delivery window of a store's package. Pure: the caller passes "now" and the schedule
// (calendar, holidays and step rules from the database), so nothing here reads the clock.

export type ShippingSchedule = {
  timezone: string;
  business_start: string; // "HH:MM"
  business_end: string; // "HH:MM"
  working_days: number[]; // ISO weekdays, 1 = Monday ... 7 = Sunday
  holidays: string[]; // "YYYY-MM-DD"
  steps: { status: string; from_status: string; offset_minutes: number; business_hours_only: boolean }[];
};

const CHAIN = ["shipped", "in_transit", "arrived_state", "out_for_delivery", "delivered"] as const;
const DAY = 1440;

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

// Wall-clock minutes of the schedule's timezone, counted as if they were UTC. Mexico has no daylight
// saving time, so one offset per call is exact; for other zones it is within an hour.
function offsetMinutes(now: Date, timezone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const local = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return Math.round((local - Math.floor(now.getTime() / 60000) * 60000) / 60000);
}

function makeCalendar(schedule: ShippingSchedule) {
  const start = toMinutes(schedule.business_start);
  const end = toMinutes(schedule.business_end);
  const holidays = new Set(schedule.holidays);
  const working = new Set(schedule.working_days);

  const dayStart = (t: number) => Math.floor(t / DAY) * DAY;
  const isWorkingDay = (t: number) => {
    const d = new Date(dayStart(t) * 60000);
    const iso = d.getUTCDay() === 0 ? 7 : d.getUTCDay();
    return working.has(iso) && !holidays.has(d.toISOString().slice(0, 10));
  };
  const nextWorkingDayStart = (t: number) => {
    let d = dayStart(t) + DAY;
    for (let guard = 0; guard < 400 && !isWorkingDay(d); guard++) d += DAY;
    return d;
  };

  /** Earliest moment at or after t when the carrier works. */
  const nextBusinessTime = (t: number): number => {
    if (isWorkingDay(t)) {
      const minute = t - dayStart(t);
      if (minute < start) return dayStart(t) + start;
      if (minute < end) return t;
    }
    return nextWorkingDayStart(t) + start;
  };

  const addBusinessMinutes = (from: number, minutes: number): number => {
    let t = nextBusinessTime(from);
    let left = minutes;
    for (let guard = 0; guard < 1000; guard++) {
      const room = dayStart(t) + end - t;
      if (left <= room) return t + left;
      left -= room;
      t = nextBusinessTime(dayStart(t) + end);
    }
    return t;
  };

  /** Same time of day, n working days later. */
  const addBusinessDays = (from: number, days: number): number => {
    let t = from;
    for (let i = 0; i < days; i++) {
      const minute = t - dayStart(t);
      t = nextWorkingDayStart(t) + minute;
    }
    return t;
  };

  return { nextBusinessTime, addBusinessMinutes, addBusinessDays };
}

/**
 * When the package of a store is expected to arrive: it ships after `prepDays` working days (and never
 * before the schedule's own "shipped" step), then follows the step rules of the database.
 */
export function estimateDelivery(
  now: Date,
  prepDaysMin: number,
  prepDaysMax: number,
  schedule: ShippingSchedule
): { earliest: Date; latest: Date } {
  const offset = offsetMinutes(now, schedule.timezone);
  const start = Math.floor(now.getTime() / 60000) + offset;
  const cal = makeCalendar(schedule);
  const rules = new Map(schedule.steps.map((s) => [s.status, s]));

  const run = (prepDays: number) => {
    const at: Record<string, number> = { confirmed: start };
    for (const status of CHAIN) {
      const rule = rules.get(status);
      if (!rule) continue;
      const base = at[rule.from_status] ?? start;
      let t = rule.business_hours_only ? cal.addBusinessMinutes(base, rule.offset_minutes) : base + rule.offset_minutes;
      if (status === "shipped") {
        t = Math.max(t, cal.addBusinessDays(start, Math.max(prepDays, 0)));
        // the database ships exactly 24 h after payment at any hour; carrier hours only apply if the rule says so
        if (rule.business_hours_only) t = cal.nextBusinessTime(t);
      }
      at[status] = t;
    }
    const last = at.delivered ?? at.shipped ?? start;
    return new Date((last - offset) * 60000);
  };

  const earliest = run(prepDaysMin);
  const latest = run(Math.max(prepDaysMax, prepDaysMin));
  return { earliest, latest };
}
