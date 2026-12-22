import { ALLOWED_VARIABLES } from "@/types/email-blocks";
import { longDate } from "./schedule";

/** Example values for previews and test emails. */
export function sampleVariables(custom: string[] = []): Record<string, string> {
  const now = Date.now();
  return {
    ...Object.fromEntries(custom.filter((c) => !ALLOWED_VARIABLES.includes(c)).map((c) => [c, `(${c})`])),
    name: "Asha",
    email: "asha@example.com",
    service: "Web hosting",
    date: longDate(new Date(now)),
    nextDate: longDate(new Date(now + 7 * 86_400_000)),
  };
}
