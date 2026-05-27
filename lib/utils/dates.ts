import { format, startOfWeek, subDays, eachDayOfInterval } from "date-fns";

/** ISO date string for a given date */
export function toISODate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

/** Today's ISO date */
export function today(): string {
  return toISODate(new Date());
}

/** JS day of week (0=Sun…6=Sat) for a date string */
export function dayOfWeek(dateStr: string): number {
  return new Date(dateStr + "T12:00:00").getDay();
}

/**
 * Should a habit be shown on a given date?
 * daily    → always
 * weekly   → on weekStart day (0 or 1)
 * custom   → if the day-of-week is in customDays
 */
export function habitDueOn(
  frequency: string,
  customDays: string | null,
  dateStr: string,
  weekStartDay: 0 | 1 = 1
): boolean {
  const dow = dayOfWeek(dateStr);
  if (frequency === "daily") return true;
  if (frequency === "weekly") return dow === weekStartDay;
  if (frequency === "custom") {
    try {
      const days: number[] = JSON.parse(customDays ?? "[]");
      return days.includes(dow);
    } catch {
      return false;
    }
  }
  return false;
}

/** Array of ISO date strings for the past N days including today */
export function lastNDays(n: number): string[] {
  const t = new Date();
  return eachDayOfInterval({ start: subDays(t, n - 1), end: t }).map(
    toISODate
  );
}

/** Week ISO dates starting from weekStartDay */
export function currentWeekDays(weekStartDay: 0 | 1 = 1): string[] {
  const start = startOfWeek(new Date(), { weekStartsOn: weekStartDay });
  return eachDayOfInterval({ start, end: new Date() }).map(toISODate);
}
