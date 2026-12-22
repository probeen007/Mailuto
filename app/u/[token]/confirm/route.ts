import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { readUnsubscribeToken } from "@/lib/unsubscribe";
import Subscriber from "@/models/Subscriber";

// POST only: mail scanners open links, and that must not unsubscribe anyone
export async function POST(request: Request, { params }: { params: { token: string } }) {
  const id = readUnsubscribeToken(params.token);
  if (!id) return NextResponse.json({ error: "Invalid link" }, { status: 400 });
  await connectDB();
  await Subscriber.updateOne({ _id: id }, { isActive: false, unsubscribedAt: new Date() });
  // Mail apps send this body for one-click unsubscribe and must not be redirected
  if ((await request.text()).includes("One-Click")) return new NextResponse(null, { status: 200 });
  return new NextResponse(null, { status: 303, headers: { Location: `/u/${params.token}?done=1` } });
}
