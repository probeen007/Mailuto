import { NextResponse } from "next/server";
import { fail, withUser } from "@/lib/route";
import { subscriberInput } from "@/lib/subscriber-input";
import Subscriber from "@/models/Subscriber";
import Group from "@/models/Group";

export const PUT = withUser<{ id: string }>(async ({ userId, request, params }) => {
  const data = subscriberInput.parse(await request.json());
  const sub = await Subscriber.findOne({ _id: params.id, userId });
  if (!sub) return fail("Subscriber not found", 404);
  if (data.groupId && !(await Group.exists({ _id: data.groupId, userId }))) return fail("Group not found", 404);

  const nextSendDate = data.nextSendDate ?? data.nextDate ?? null;
  const nextDate = data.nextDate ?? null;
  const moved = (a: Date | null, b?: Date | null) => +(a ?? 0) !== +(b ?? 0);
  sub.set({
    name: data.name,
    email: data.email,
    service: data.service,
    groupId: data.groupId || null,
    customVariables: data.customVariables ?? {},
    // An unsubscribe always wins over the form
    isActive: data.isActive && !sub.unsubscribedAt,
    // A newly picked day becomes the day to keep for monthly repeats, and starts with a clean slate
    ...(moved(nextSendDate, sub.nextSendDate) && { nextSendDate, sendDay: undefined, lastError: undefined, failCount: 0 }),
    ...(moved(nextDate, sub.nextDate) && { nextDate, dueDay: undefined }),
  });
  await sub.save();
  return NextResponse.json(sub);
});

export const DELETE = withUser<{ id: string }>(async ({ userId, params }) => {
  const sub = await Subscriber.findOneAndDelete({ _id: params.id, userId });
  return sub ? NextResponse.json({ ok: true }) : fail("Subscriber not found", 404);
});
