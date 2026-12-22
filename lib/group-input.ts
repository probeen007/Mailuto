import { z } from "zod";

export const groupInput = z.object({
  name: z.string().trim().min(1, "Group name is required").max(100, "Group name is too long"),
  templateId: z.string().min(1, "Choose an email to send"),
  intervalDays: z.number().int("Use whole days").min(1, "Use at least 1 day").max(3650, "Use at most 3650 days").default(30),
  repeatUnit: z.enum(["days", "months"]).default("days"),
  isActive: z.boolean().default(true),
});
