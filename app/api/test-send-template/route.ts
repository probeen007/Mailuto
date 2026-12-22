import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { fail, withUser } from "@/lib/route";
import { sendEmail } from "@/lib/email";
import { dailyLimitReached } from "@/lib/reminders";
import { renderTemplate } from "@/lib/render-template";
import { sampleVariables } from "@/lib/sample";
import { templateInput } from "@/lib/template-input";
import { replaceTemplateVariables } from "@/lib/template-utils";
import Subscriber from "@/models/Subscriber";

// Sends an unsaved template to the signed-in owner, never to an address from the request
export const POST = withUser(async ({ userId, request }) => {
  const to = (await auth())?.user?.email;
  if (!to) return fail("Your account has no email address");
  const template = templateInput({ name: "Test", ...(await request.json()) });
  if (await dailyLimitReached(userId)) return fail("Daily email limit reached. Try again tomorrow.", 429);

  const people = await Subscriber.find({ userId }, "customVariables").limit(200);
  const sample = sampleVariables(people.flatMap((p) => Object.keys(p.customVariables ?? {})));
  const subject = `[Test] ${replaceTemplateVariables(template.subject, sample)}`;
  const body = renderTemplate(template, sample);
  if (!(await sendEmail({ to, subject, body }))) return fail("The email service refused it. Try again in a minute.", 502);
  return NextResponse.json({ message: `Test sent to ${to}` });
});
