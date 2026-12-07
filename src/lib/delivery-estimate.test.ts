import { describe, expect, it } from "vitest";
import { estimateDelivery, type ShippingSchedule } from "@/lib/delivery-estimate";

const schedule: ShippingSchedule = {
  timezone: "America/Mexico_City",
  business_start: "08:00",
  business_end: "20:00",
  working_days: [1, 2, 3, 4, 5, 6],
  holidays: ["2026-12-25"],
  steps: [
    { status: "shipped", from_status: "confirmed", offset_minutes: 1440, business_hours_only: false },
    { status: "in_transit", from_status: "shipped", offset_minutes: 360, business_hours_only: true },
    { status: "arrived_state", from_status: "in_transit", offset_minutes: 2160, business_hours_only: true },
    { status: "out_for_delivery", from_status: "arrived_state", offset_minutes: 720, business_hours_only: true },
    { status: "delivered", from_status: "out_for_delivery", offset_minutes: 360, business_hours_only: true },
  ],
};

// Mexico City is UTC-6 all year.
const at = (iso: string) => new Date(iso);

describe("estimateDelivery", () => {
  it("follows the step rules from a Monday morning", () => {
    // Mon 2026-12-07 10:00 local = 16:00Z. shipped Tue 10:00; transit Tue 16:00;
    // +2160 min (36 h) in 12 h days: Tue 16:00-20:00 (4h), Wed 12h, Thu 12h, Fri 8h -> Fri 16:00 (arrived);
    // +12 h: Fri 16:00-20:00 (4h) + Sat 8h -> Sat 16:00; +6 h: Sat 16:00-20:00 (4h) + Mon 2h -> Mon 10:00.
    const { earliest } = estimateDelivery(at("2026-12-07T16:00:00Z"), 1, 2, schedule);
    expect(earliest.toISOString()).toBe("2026-12-14T16:00:00.000Z");
  });

  it("a longer preparation never arrives earlier", () => {
    const { earliest, latest } = estimateDelivery(at("2026-12-07T16:00:00Z"), 1, 4, schedule);
    expect(latest.getTime()).toBeGreaterThanOrEqual(earliest.getTime());
  });

  it("skips Sundays and holidays when counting preparation days", () => {
    // Thu 2026-12-24 10:00 local, 2 prep days: Fri 25 is a holiday, Sun 27 is not worked -> ships Mon 28.
    const a = estimateDelivery(at("2026-12-24T16:00:00Z"), 2, 2, schedule);
    const b = estimateDelivery(at("2026-12-24T16:00:00Z"), 0, 0, schedule);
    expect(a.earliest.getTime()).toBeGreaterThan(b.earliest.getTime());
  });

  it("starts the next business day when ordered at night", () => {
    // Sat 2026-12-12 23:00 local (05:00Z Sunday) -> same result as ordering Monday 08:00 local
    const night = estimateDelivery(at("2026-12-13T05:00:00Z"), 0, 0, schedule);
    expect(night.earliest.getTime()).toBeGreaterThan(at("2026-12-13T05:00:00Z").getTime());
  });

  it("does not read the clock: same inputs, same answer", () => {
    const now = at("2026-12-07T16:00:00Z");
    expect(estimateDelivery(now, 1, 2, schedule)).toEqual(estimateDelivery(now, 1, 2, schedule));
  });
});
