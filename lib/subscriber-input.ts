import { z } from "zod";
import { parseDay } from "./schedule";

const day = z.string().optional().transform((value, ctx) => {
  if (!value) return undefined;
  const date = parseDay(value);
  if (!date) ctx.addIssue({ code: z.ZodIssueCode.custom, message: `"${value}" is not a date like 2027-01-31` });
  return date ?? undefined;
});

export const subscriberInput = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name is too long"),
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  service: z.string().trim().min(1, "Service is required").max(100, "Service is too long"),
  groupId: z.string().optional(),
  nextDate: day,
  nextSendDate: day,
  isActive: z.boolean().optional().default(true),
  customVariables: z.record(z.string().regex(/^\w+$/, "Detail names can only use letters, numbers and _"), z.string().max(2000)).optional(),
});
