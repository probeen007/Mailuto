import { shortDay } from "./schedule";

export interface Person {
  _id: string;
  name: string;
  email: string;
  service: string;
  groupId?: string | { _id: string; name: string } | null;
  nextDate?: string;
  nextSendDate?: string;
  isActive?: boolean;
  customVariables?: Record<string, string>;
  lastSentAt?: string;
  lastError?: string;
  unsubscribedAt?: string;
}

export const groupIdOf = (p: Person) => (typeof p.groupId === "string" ? p.groupId : p.groupId?._id) ?? "";

/** Whole days from today, on the viewer's calendar. */
export function daysUntil(iso: string, now = new Date()) {
  return Math.round((Date.parse(iso) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000);
}

export type Status = { label: string; detail?: string; tone: "good" | "quiet" | "problem" };

/** One plain sentence on where this person stands. `problem` means the owner has to do something. */
export function statusOf(p: Person, groupActive = true): Status {
  if (p.unsubscribedAt) return { label: "Unsubscribed", tone: "quiet" };
  if (p.isActive === false) return { label: "Paused", tone: "quiet" };
  if (!groupIdOf(p)) return { label: "Needs a group", detail: "Nothing is sent until you pick one.", tone: "problem" };
  if (!p.nextSendDate) return { label: "Needs a send date", detail: "Nothing is sent until you set one.", tone: "problem" };
  if (p.lastError) return { label: "Not sent", detail: p.lastError, tone: "problem" };
  if (!groupActive) return { label: "Group paused", tone: "quiet" };
  const days = daysUntil(p.nextSendDate);
  if (days < -1) return { label: `Late by ${-days} days`, detail: "It goes out on the next daily run.", tone: "problem" };
  if (days <= 0) return { label: "Sends today", tone: "good" };
  if (days === 1) return { label: "Sends tomorrow", tone: "good" };
  return { label: days <= 30 ? `Sends in ${days} days` : `Sends ${shortDay(p.nextSendDate)}`, tone: "good" };
}
