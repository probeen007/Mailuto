import { createHmac, timingSafeEqual } from "node:crypto";

function sign(id: string) {
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return createHmac("sha256", secret).update(`unsubscribe:${id}`).digest("base64url");
}

export const unsubscribeToken = (id: string) => `${id}.${sign(id)}`;

/** The subscriber id, or null when the link was tampered with. */
export function readUnsubscribeToken(token: string): string | null {
  const [id, sig = ""] = token.split(".");
  if (!/^[0-9a-f]{24}$/.test(id)) return null;
  const a = Buffer.from(sig), b = Buffer.from(sign(id));
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}
