import { NextResponse } from "next/server";
import { withUser } from "@/lib/route";
import SendLog from "@/models/SendLog";

// The newest 100 entries, for everyone or for one person (?subscriberId=)
export const dynamic = "force-dynamic";

export const GET = withUser(async ({ userId, request }) => {
  const subscriberId = request.nextUrl.searchParams.get("subscriberId");
  return NextResponse.json(await SendLog.find({ userId, ...(subscriberId && { subscriberId }) }).sort({ createdAt: -1 }).limit(100));
});
