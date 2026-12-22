import { NextResponse } from "next/server";
import { fail, withUser } from "@/lib/route";
import { groupInput } from "@/lib/group-input";
import Group from "@/models/Group";
import Template from "@/models/Template";
import Subscriber from "@/models/Subscriber";

export const GET = withUser<{ id: string }>(async ({ userId, params }) => {
  void Template; // registers the model that populate needs
  const group = await Group.findOne({ _id: params.id, userId }).populate("templateId", "name subject");
  if (!group) return fail("Group not found", 404);
  const subscribers = await Subscriber.find({ groupId: params.id, userId }).sort({ createdAt: -1 });
  return NextResponse.json({ ...group.toObject(), subscribers });
});

export const PUT = withUser<{ id: string }>(async ({ userId, request, params }) => {
  const data = groupInput.parse(await request.json());
  if (!(await Template.exists({ _id: data.templateId, userId }))) return fail("Template not found", 404);
  const group = await Group.findOneAndUpdate({ _id: params.id, userId }, data, { new: true });
  return group ? NextResponse.json(group) : fail("Group not found", 404);
});

export const DELETE = withUser<{ id: string }>(async ({ userId, params }) => {
  const people = await Subscriber.countDocuments({ groupId: params.id, userId });
  if (people) return fail(`This group still has ${people} ${people === 1 ? "person" : "people"}. Move or delete them first.`, 409);
  const group = await Group.findOneAndDelete({ _id: params.id, userId });
  return group ? NextResponse.json({ ok: true }) : fail("Group not found", 404);
});
