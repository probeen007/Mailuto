import { NextResponse } from "next/server";
import { fail, withUser } from "@/lib/route";
import { groupInput } from "@/lib/group-input";
import Group from "@/models/Group";
import Template from "@/models/Template";
import Subscriber from "@/models/Subscriber";

export const dynamic = "force-dynamic";

export const GET = withUser(async ({ userId }) => {
  void Template; // registers the model that populate needs
  const groups = await Group.find({ userId }).populate("templateId", "name subject").sort({ createdAt: -1 });
  return NextResponse.json(await Promise.all(groups.map(async (group) => ({
    ...group.toObject(),
    subscriberCount: await Subscriber.countDocuments({ groupId: group._id, userId }),
  }))));
});

export const POST = withUser(async ({ userId, request }) => {
  const data = groupInput.parse(await request.json());
  if (!(await Template.exists({ _id: data.templateId, userId }))) return fail("Template not found", 404);
  return NextResponse.json(await Group.create({ ...data, userId }), { status: 201 });
});
