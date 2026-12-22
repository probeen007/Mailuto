// Send dates are calendar days stored as UTC midnight, so all date maths here is in UTC.
export interface Repeat {
  intervalDays: number;
  repeatUnit?: "days" | "months";
}

const DAY = 86_400_000;

/** One cycle later. `anchorDay` keeps "the 31st" on the last day of short months without drifting. */
export function nextCycle(from: Date, repeat: Repeat, anchorDay = from.getUTCDate()): Date {
  if (repeat.repeatUnit !== "months") return new Date(from.getTime() + repeat.intervalDays * DAY);
  const next = new Date(from);
  next.setUTCDate(1);
  next.setUTCMonth(next.getUTCMonth() + Math.max(1, Math.round(repeat.intervalDays / 30.4)));
  const lastDay = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
  next.setUTCDate(Math.min(anchorDay, lastDay));
  return next;
}

/** The first cycle after `now`: a late reminder goes out once, then the usual rhythm continues. */
export function cycleAfter(from: Date, repeat: Repeat, now: Date, anchorDay?: number): Date {
  const anchor = anchorDay ?? from.getUTCDate();
  let next = nextCycle(from, repeat, anchor);
  while (next <= now) next = nextCycle(next, repeat, anchor);
  return next;
}

export function upcoming(from: Date, repeat: Repeat, count: number): Date[] {
  const dates = [from];
  while (dates.length < count) dates.push(nextCycle(dates[dates.length - 1], repeat, from.getUTCDate()));
  return dates;
}

/** Strict YYYY-MM-DD, so 03/04 is refused instead of guessed. Full ISO timestamps are accepted too. */
export function parseDay(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})(T.*)?$/.exec(value.trim());
  if (!m) return null;
  const day = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return day.getUTCMonth() === +m[2] - 1 && day.getUTCDate() === +m[3] ? day : null;
}

export const longDate = (d: Date) =>
  d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export const shortDay = (d: string | Date) =>
  new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
