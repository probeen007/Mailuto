import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";

interface Context<P> { userId: string; request: NextRequest; params: P }

export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Signed-in API route: checks the session, connects, and turns expected errors into clear answers. */
export function withUser<P = Record<string, string>>(handler: (ctx: Context<P>) => Promise<Response>) {
  return async (request: NextRequest, { params }: { params: P }) => {
    try {
      const session = await auth();
      if (!session?.user?.id) return fail("You're signed out. Sign in again to continue.", 401);
      await connectDB();
      return await handler({ userId: session.user.id, request, params });
    } catch (error) {
      if (error instanceof z.ZodError) return fail(error.errors.map((e) => e.message).join(", "));
      if (error instanceof SyntaxError) return fail("The request could not be read");
      if ((error as Error)?.name === "CastError") return fail("Not found", 404);
      console.error(`${request.method} ${request.nextUrl.pathname}:`, error);
      return fail("Something went wrong. Try again.", 500);
    }
  };
}

export const appOrigin = (request: Request) => process.env.NEXTAUTH_URL?.replace(/\/$/, "") || new URL(request.url).origin;
