import { NextResponse } from "next/server";
import { z } from "zod";
import { fail, withUser } from "@/lib/route";
import { CSV_FIELDS, MAX_ROWS, rowError } from "@/lib/csv";
import { parseDay } from "@/lib/schedule";
import Subscriber from "@/models/Subscriber";
import Group from "@/models/Group";

const input = z.object({
  csvData: z.array(z.record(z.string().max(2000))).min(1, "The file has no rows").max(MAX_ROWS, `Import up to ${MAX_ROWS} rows at a time`),
  groupId: z.string().min(1, "Choose a group"),
});

const key = (email: string, service: string) => `${email.trim().toLowerCase()}\n${service.trim().toLowerCase()}`;

export const POST = withUser(async ({ userId, request }) => {
  const { csvData, groupId } = input.parse(await request.json());
  if (!(await Group.exists({ _id: groupId, userId }))) return fail("Group not found", 404);

  // The same person may have several services, but not the same one twice
  const seen = new Set((await Subscriber.find({ userId }, "email service")).map((s) => key(s.email, s.service)));
  const errors: { row: number; email: string; error: string }[] = [];
  const people: object[] = [];

  csvData.forEach((row, i) => {
    let error = rowError(row);
    if (!error && seen.has(key(row.email, row.service))) error = `Already on your list for "${row.service}"`;
    if (error) return errors.push({ row: i + 1, email: row.email ?? "", error });
    seen.add(key(row.email, row.service));

    const nextDate = row.nextDate ? parseDay(row.nextDate) : undefined;
    people.push({
      userId,
      groupId,
      name: row.name.trim(),
      email: row.email.trim().toLowerCase(),
      service: row.service.trim(),
      nextDate,
      nextSendDate: row.nextSendDate ? parseDay(row.nextSendDate) : nextDate,
      isActive: true,
      customVariables: Object.fromEntries(Object.entries(row).filter(([k, v]) => !CSV_FIELDS.includes(k) && /^\w+$/.test(k) && v)),
    });
  });

  await Subscriber.insertMany(people);
  return NextResponse.json({ success: people.length, failed: errors.length, errors });
});
