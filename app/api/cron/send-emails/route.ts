import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { escapeHtml } from "@/lib/template-utils";
import { appOrigin } from "@/lib/route";
import { sendReminder } from "@/lib/reminders";
import Subscriber from "@/models/Subscriber";
import Group from "@/models/Group";
import User from "@/models/User";

export const dynamic = 'force-dynamic';
export const maxDuration = 60;
const TIME_BUDGET = 45_000; // stop early and leave the rest for the next run


export async function GET(request: Request) {
  // Fail closed: no CRON_SECRET configured means nobody can trigger sends
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret || request.headers.get('authorization') !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized - Invalid or missing CRON_SECRET' }, { status: 401 });
  }

  try {
    await connectDB();
    const now = new Date();
    const origin = appOrigin(request);

    // Everyone who is due, however late, so a missed run is caught up. Paused groups wait.
    const due = await Subscriber.find({
      isActive: true,
      unsubscribedAt: null,
      nextSendDate: { $lte: now },
      groupId: { $in: await Group.distinct('_id', { isActive: true }) },
    })
      .sort({ nextSendDate: 1 })
      .limit(100); // per run, to stay inside the function time limit

    let success = 0;
    let processed = 0;
    const gaveUp = new Map<string, string[]>();
    for (const sub of due) {
      if (Date.now() - now.getTime() > TIME_BUDGET) break;
      processed++;
      try {
        const result = await sendReminder(sub, origin, now);
        if (result.ok) success++;
        if (result.gaveUp) {
          const key = String(sub.userId);
          gaveUp.set(key, [...(gaveUp.get(key) ?? []), `${sub.name} (${sub.email}): ${result.error}`]);
        }
      } catch (error) {
        console.error(`Reminder failed for subscriber ${sub._id}:`, error);
      }
    }

    // Tell the owner once, after the last try
    for (const [userId, lines] of Array.from(gaveUp)) {
      const owner = await User.findById(userId);
      if (owner) {
        await sendEmail({
          to: owner.email,
          subject: `${lines.length === 1 ? 'A reminder' : `${lines.length} reminders`} could not be sent`,
          body: `<p>We tried 3 times, then stopped until the next date:</p><ul>${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul><p><a href="${origin}/dashboard">Open Mailuto</a></p>`,
        });
      }
    }

    return NextResponse.json({ message: 'Cron job completed', processed, success, failed: processed - success, left: due.length - processed });
  } catch (error) {
    console.error('Cron job error:', error);
    return NextResponse.json({ error: 'Cron job failed' }, { status: 500 });
  }
}
