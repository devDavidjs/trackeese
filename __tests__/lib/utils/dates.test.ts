import { describe, it, expect } from "vitest";
import { format } from "date-fns";
import { toISODate, dayOfWeek, habitDueOn, lastNDays } from "@/lib/utils/dates";

// Fixed reference dates (UTC-safe: use local midnight via new Date(y,m,d))
// 2024-03-18 = Monday, 2024-03-17 = Sunday, 2024-03-19 = Tuesday, 2024-03-16 = Saturday
const MONDAY = "2024-03-18";
const TUESDAY = "2024-03-19";
const SATURDAY = "2024-03-16";
const SUNDAY = "2024-03-17";

// ── toISODate ─────────────────────────────────────────────────────────────────

describe("toISODate", () => {
  it("formats a date to YYYY-MM-DD", () => {
    expect(toISODate(new Date(2024, 2, 15))).toBe("2024-03-15");
  });

  it("pads month and day with leading zeros", () => {
    expect(toISODate(new Date(2024, 0, 5))).toBe("2024-01-05");
  });
});

// ── dayOfWeek ─────────────────────────────────────────────────────────────────

describe("dayOfWeek", () => {
  it("returns 1 for Monday", () => {
    expect(dayOfWeek(MONDAY)).toBe(1);
  });

  it("returns 0 for Sunday", () => {
    expect(dayOfWeek(SUNDAY)).toBe(0);
  });

  it("returns 6 for Saturday", () => {
    expect(dayOfWeek(SATURDAY)).toBe(6);
  });
});

// ── habitDueOn ────────────────────────────────────────────────────────────────

describe("habitDueOn — daily", () => {
  it("is always due regardless of the day", () => {
    expect(habitDueOn("daily", null, MONDAY)).toBe(true);
    expect(habitDueOn("daily", null, SUNDAY)).toBe(true);
    expect(habitDueOn("daily", null, SATURDAY)).toBe(true);
  });
});

describe("habitDueOn — weekly", () => {
  it("is due on Monday when weekStartDay is 1", () => {
    expect(habitDueOn("weekly", null, MONDAY, 1)).toBe(true);
    expect(habitDueOn("weekly", null, TUESDAY, 1)).toBe(false);
    expect(habitDueOn("weekly", null, SUNDAY, 1)).toBe(false);
  });

  it("is due on Sunday when weekStartDay is 0", () => {
    expect(habitDueOn("weekly", null, SUNDAY, 0)).toBe(true);
    expect(habitDueOn("weekly", null, MONDAY, 0)).toBe(false);
  });

  it("defaults to weekStartDay 1 (Monday)", () => {
    expect(habitDueOn("weekly", null, MONDAY)).toBe(true);
    expect(habitDueOn("weekly", null, SUNDAY)).toBe(false);
  });
});

describe("habitDueOn — custom", () => {
  it("is due on days listed in customDays", () => {
    const weekdays = JSON.stringify([1, 2, 3, 4, 5]); // Mon–Fri
    expect(habitDueOn("custom", weekdays, MONDAY)).toBe(true);
    expect(habitDueOn("custom", weekdays, TUESDAY)).toBe(true);
    expect(habitDueOn("custom", weekdays, SATURDAY)).toBe(false);
    expect(habitDueOn("custom", weekdays, SUNDAY)).toBe(false);
  });

  it("returns false when the day is not in customDays", () => {
    const weekends = JSON.stringify([0, 6]); // Sun, Sat
    expect(habitDueOn("custom", weekends, MONDAY)).toBe(false);
    expect(habitDueOn("custom", weekends, SATURDAY)).toBe(true);
    expect(habitDueOn("custom", weekends, SUNDAY)).toBe(true);
  });

  it("returns false for null customDays (treated as empty array)", () => {
    expect(habitDueOn("custom", null, MONDAY)).toBe(false);
  });

  it("returns false for malformed JSON", () => {
    expect(habitDueOn("custom", "not-json", MONDAY)).toBe(false);
  });

  it("returns false for an empty day list", () => {
    expect(habitDueOn("custom", "[]", MONDAY)).toBe(false);
  });
});

describe("habitDueOn — unknown frequency", () => {
  it("returns false", () => {
    expect(habitDueOn("biweekly", null, MONDAY)).toBe(false);
    expect(habitDueOn("", null, MONDAY)).toBe(false);
  });
});

// ── lastNDays ─────────────────────────────────────────────────────────────────

describe("lastNDays", () => {
  it("returns exactly N dates", () => {
    expect(lastNDays(1)).toHaveLength(1);
    expect(lastNDays(7)).toHaveLength(7);
    expect(lastNDays(30)).toHaveLength(30);
    expect(lastNDays(365)).toHaveLength(365);
  });

  it("ends with today", () => {
    const days = lastNDays(7);
    const todayStr = format(new Date(), "yyyy-MM-dd");
    expect(days[days.length - 1]).toBe(todayStr);
  });

  it("returns dates in ascending order", () => {
    const days = lastNDays(7);
    for (let i = 1; i < days.length; i++) {
      expect(days[i] > days[i - 1]).toBe(true);
    }
  });

  it("returns strings in YYYY-MM-DD format", () => {
    const days = lastNDays(3);
    for (const day of days) {
      expect(day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
