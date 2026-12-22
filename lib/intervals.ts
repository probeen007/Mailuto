import type { Repeat } from "./schedule";

// Monthly presets keep the same day of the month. intervalDays then only says how many months.
export const INTERVALS: (Required<Repeat> & { label: string })[] = [
  { intervalDays: 7, repeatUnit: "days", label: "Every week" },
  { intervalDays: 30, repeatUnit: "months", label: "Every month" },
  { intervalDays: 90, repeatUnit: "months", label: "Every 3 months" },
  { intervalDays: 365, repeatUnit: "months", label: "Every year" },
];

export const sameRepeat = (a: Repeat, b: Repeat) =>
  a.intervalDays === b.intervalDays && (a.repeatUnit ?? "days") === (b.repeatUnit ?? "days");

export const repeatLabel = (r: Repeat) =>
  INTERVALS.find((o) => sameRepeat(o, r))?.label ?? (r.intervalDays === 1 ? "Every day" : `Every ${r.intervalDays} days`);
