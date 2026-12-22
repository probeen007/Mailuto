import { NextResponse } from "next/server";
import { fail, withUser } from "@/lib/route";
import { subscriberInput } from "@/lib/subscriber-input";
import Subscriber from "@/models/Subscriber";
import Group from "@/models/Group";

export const dynamic = "force-dynamic";

export const GET = withUser(async ({ userId, request }) => {
  void Group; // registers the model that populate needs
  const groupId = request.nextUrl.searchParams.get("groupId");
  return NextResponse.json(await Subscriber.find({ userId, ...(groupId && { groupId }) }).populate("groupId", "name").sort({ createdAt: -1 }));
});

export const POST = withUser(async ({ userId, request }) => {
  const data = subscriberInput.parse(await request.json());
  if (data.groupId && !(await Group.exists({ _id: data.groupId, userId }))) return fail("Group not found", 404);
  const subscriber = await Subscriber.create({
    ...data,
    groupId: data.groupId || undefined,
    nextSendDate: data.nextSendDate ?? data.nextDate,
    userId,
  });
  return NextResponse.json(subscriber, { status: 201 });
});
