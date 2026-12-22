import { NextResponse } from "next/server";
import { appOrigin, fail, withUser } from "@/lib/route";
import { compose, dailyLimitReached } from "@/lib/reminders";
import { sendEmail } from "@/lib/email";
import Subscriber from "@/models/Subscriber";
import Group from "@/models/Group";
import SendLog from "@/models/SendLog";

export const maxDuration = 60;

// Emails everyone active right now, without moving anybody's next date
export const POST = withUser(async ({ userId, request }) => {
  const groups = new Map((await Group.find({ userId, isActive: true })).map((g) => [String(g._id), g]));
  const people = await Subscriber.find({ userId, isActive: true, unsubscribedAt: null, groupId: { $in: Array.from(groups.keys()) } }).limit(50);

  const results = [];
  for (const person of people) {
    if (await dailyLimitReached(userId)) return fail("Daily email limit reached. Try again tomorrow.", 429);
    let error = "";
    let mail;
    try {
      mail = await compose(person, groups.get(String(person.groupId)), person.nextSendDate ?? new Date(), appOrigin(request));
      if (!(await sendEmail(mail))) error = "The email service refused it";
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
    await SendLog.create({ userId, subscriberId: person._id, name: person.name, email: person.email, status: error ? "failed" : "sent", subject: mail?.subject, body: mail?.body, ...(error && { error }) });
    results.push({ name: person.name, email: person.email, error });
  }
  return NextResponse.json({ sent: results.filter((r) => !r.error).length, results });
});
