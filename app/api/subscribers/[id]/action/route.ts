import { NextResponse } from "next/server";
import { z } from "zod";
import { appOrigin, fail, withUser } from "@/lib/route";
import { sendReminder, skipCycle, type Outcome } from "@/lib/reminders";
import Subscriber from "@/models/Subscriber";

const input = z.object({ action: z.enum(["paid", "skipped", "pause", "resume", "send"]) });

export const POST = withUser<{ id: string }>(async ({ userId, request, params }) => {
  const { action } = input.parse(await request.json());
  const sub = await Subscriber.findOne({ _id: params.id, userId });
  if (!sub) return fail("Subscriber not found", 404);
  if (sub.unsubscribedAt && action !== "pause") return fail("This person unsubscribed, so they can't be emailed", 409);

  let result: Outcome = { ok: true };
  if (action === "pause" || action === "resume") await Subscriber.updateOne({ _id: sub._id }, { isActive: action === "resume" });
  else if (action === "send") result = await sendReminder(sub, appOrigin(request));
  else result = await skipCycle(sub, action);

  if (!result.ok) return fail(result.error ?? "That didn't work", 409);
  return NextResponse.json(await Subscriber.findById(sub._id));
});
