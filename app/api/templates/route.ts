import { NextResponse } from "next/server";
import { withUser } from "@/lib/route";
import { templateInput } from "@/lib/template-input";
import Template from "@/models/Template";

export const dynamic = "force-dynamic";

export const GET = withUser(async ({ userId }) =>
  NextResponse.json(await Template.find({ userId }).sort({ createdAt: -1 })));

export const POST = withUser(async ({ userId, request }) =>
  NextResponse.json(await Template.create({ ...templateInput(await request.json()), userId }), { status: 201 }));
