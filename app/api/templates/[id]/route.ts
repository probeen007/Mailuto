import { NextResponse } from "next/server";
import { fail, withUser } from "@/lib/route";
import { templateInput } from "@/lib/template-input";
import Template from "@/models/Template";
import Group from "@/models/Group";

export const GET = withUser<{ id: string }>(async ({ userId, params }) => {
  const template = await Template.findOne({ _id: params.id, userId });
  return template ? NextResponse.json(template) : fail("Template not found", 404);
});

export const PUT = withUser<{ id: string }>(async ({ userId, request, params }) => {
  const template = await Template.findOne({ _id: params.id, userId });
  if (!template) return fail("Template not found", 404);
  template.set(templateInput(await request.json()));
  await template.save();
  return NextResponse.json(template);
});

export const DELETE = withUser<{ id: string }>(async ({ userId, params }) => {
  const groups = await Group.find({ templateId: params.id, userId }, "name");
  if (groups.length) return fail(`Still used by ${groups.map((g) => `"${g.name}"`).join(", ")}. Give ${groups.length === 1 ? "that group" : "those groups"} another email first.`, 409);
  const template = await Template.findOneAndDelete({ _id: params.id, userId });
  return template ? NextResponse.json({ ok: true }) : fail("Template not found", 404);
});
