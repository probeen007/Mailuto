import Subscriber from "@/models/Subscriber";
import Group from "@/models/Group";
import Template from "@/models/Template";
import User from "@/models/User";
import SendLog from "@/models/SendLog";
import { sendEmail } from "@/lib/email";
import { missingVariables, replaceTemplateVariables } from "@/lib/template-utils";
import { labelOf } from "@/lib/placeholders";
import { renderTemplate } from "@/lib/render-template";
import { cycleAfter, longDate, nextCycle } from "@/lib/schedule";
import { unsubscribeToken } from "@/lib/unsubscribe";

const MAX_TRIES = 3;
// Everyone shares one sender address, so one account must not be able to burn it
const DAILY_LIMIT = Number(process.env.DAILY_SEND_LIMIT) || 300;

export async function dailyLimitReached(userId: unknown, now = new Date()) {
  const since = new Date(now.getTime() - 86_400_000);
  return (await SendLog.countDocuments({ userId, status: "sent", createdAt: { $gte: since } })) >= DAILY_LIMIT;
}

export type Outcome = { ok: boolean; error?: string; gaveUp?: boolean };

function withFooter(html: string, url: string) {
  const footer = `<p style="margin:24px 0;text-align:center;font:12px Arial,sans-serif;color:#666666">Don't want these reminders? <a href="${url}" style="color:#666666">Unsubscribe</a></p>`;
  const end = html.toLowerCase().lastIndexOf("</body>");
  return end === -1 ? html + footer : html.slice(0, end) + footer + html.slice(end);
}

/** The due date for this cycle. Older records kept their first due date forever, so catch those up. */
function dueDate(sub: any, group: any): Date | undefined {
  let due: Date | undefined = sub.nextDate ?? undefined;
  if (!due) return undefined;
  const day = sub.dueDay ?? due.getUTCDate();
  for (let next = nextCycle(due, group, day); next <= sub.nextSendDate; next = nextCycle(due, group, day)) due = next;
  return due;
}

/** The dates after this cycle. The due date moves by as many cycles as the send date does. */
export function advance(sub: any, group: any, now: Date) {
  const from: Date = sub.nextSendDate;
  const anchorDay = sub.sendDay ?? from.getUTCDate();
  const nextSendDate = cycleAfter(from, group, now, anchorDay);
  let nextDate = dueDate(sub, group);
  if (nextDate) {
    const dueDay = sub.dueDay ?? sub.nextDate.getUTCDate();
    for (let d = from; d < nextSendDate; d = nextCycle(d, group, anchorDay)) nextDate = nextCycle(nextDate, group, dueDay);
    return { nextSendDate, sendDay: anchorDay, nextDate, dueDay };
  }
  return { nextSendDate, sendDay: anchorDay };
}

/** Builds the finished email for one person. */
export async function compose(sub: any, group: any, nextSendDate: Date, origin: string, now = new Date()) {
  const template = await Template.findOne({ _id: group.templateId, userId: sub.userId });
  if (!template) throw new Error("The email template was deleted");
  const owner = await User.findById(sub.userId);
  const variables: Record<string, string> = {
    name: sub.name || "",
    email: sub.email || "",
    service: sub.service || "",
    date: longDate(now),
    nextDate: longDate((sub.nextSendDate && dueDate(sub, group)) || sub.nextDate || nextSendDate),
    ...(sub.customVariables ?? {}),
  };
  const html = renderTemplate(template, variables);
  if (!html) throw new Error("The email template is empty");
  const subject = replaceTemplateVariables(template.subject, variables).replace(/\s+/g, " ").trim();
  const source = `${template.subject} ${template.isHtmlMode ? template.htmlBody : template.isBlockBased ? JSON.stringify(template.blocks) : template.body}`;
  const missing = missingVariables(source, variables);
  if (missing.length) throw new Error(`No value for ${missing.map((m) => `"${labelOf(m)}"`).join(", ")}`);
  const url = `${origin}/u/${unsubscribeToken(String(sub._id))}`;
  return {
    to: sub.email as string,
    subject,
    body: withFooter(html, url),
    replyTo: owner?.email as string | undefined,
    headers: { "List-Unsubscribe": `<${url}/confirm>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  };
}

/**
 * Sends one reminder for the current cycle. The date is moved first, in a single atomic step, so two
 * overlapping runs can never both send. A failed send puts the date back, up to MAX_TRIES times.
 */
export async function sendReminder(sub: any, origin: string, now = new Date()): Promise<Outcome> {
  const group = await Group.findOne({ _id: sub.groupId, userId: sub.userId });
  if (!group) return { ok: false, error: "Not in a group" };
  if (!sub.nextSendDate) return { ok: false, error: "No send date" };
  if (await dailyLimitReached(sub.userId, now)) return { ok: false, error: `Daily limit of ${DAILY_LIMIT} emails reached. It will go out tomorrow.` };

  const before = {
    nextSendDate: sub.nextSendDate,
    ...(sub.nextDate && { nextDate: sub.nextDate }),
  };
  const after = advance(sub, group, now);
  const claimed = await Subscriber.findOneAndUpdate(
    { _id: sub._id, nextSendDate: sub.nextSendDate, isActive: true, unsubscribedAt: null },
    after
  );
  if (!claimed) return { ok: false, error: "Already handled, paused or unsubscribed" };

  const log = await SendLog.create({ userId: sub.userId, subscriberId: sub._id, name: sub.name, email: sub.email, status: "sending" });

  let error = "";
  try {
    const mail = await compose(sub, group, after.nextSendDate, origin, now);
    Object.assign(log, { subject: mail.subject, body: mail.body });
    if (!(await sendEmail(mail))) error = "The email service refused it";
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }

  log.status = error ? "failed" : "sent";
  if (error) log.error = error;
  await log.save();

  if (!error) {
    await Subscriber.updateOne({ _id: sub._id }, { $set: { lastSentAt: now, failCount: 0 }, $unset: { lastError: 1 } });
    return { ok: true };
  }
  const failCount = (sub.failCount ?? 0) + 1;
  const gaveUp = failCount >= MAX_TRIES;
  // Only put the date back if nobody edited it in the meantime
  await Subscriber.updateOne(
    { _id: sub._id, nextSendDate: after.nextSendDate },
    { $set: { lastError: error, failCount: gaveUp ? 0 : failCount, ...(!gaveUp && before) } }
  );
  return { ok: false, error, gaveUp };
}

/** Marks this cycle as paid or skipped: no email, straight to the next date. */
export async function skipCycle(sub: any, status: "paid" | "skipped", now = new Date()): Promise<Outcome> {
  const group = await Group.findOne({ _id: sub.groupId, userId: sub.userId });
  if (!group) return { ok: false, error: "Add this person to a group first" };
  if (!sub.nextSendDate) return { ok: false, error: "Set a send date first" };
  const moved = await Subscriber.findOneAndUpdate(
    { _id: sub._id, nextSendDate: sub.nextSendDate },
    { $set: { ...advance(sub, group, now), failCount: 0 }, $unset: { lastError: 1 } }
  );
  if (!moved) return { ok: false, error: "This reminder just changed. Reload and try again." };
  await SendLog.create({ userId: sub.userId, subscriberId: sub._id, name: sub.name, email: sub.email, status });
  return { ok: true };
}
