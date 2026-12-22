// Self-check for the date and CSV rules. No database, no email: node scripts/check-dates.mts
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
registerHooks({ resolve: (s, c, next) => next(s === "./schedule" ? "./schedule.ts" : s, c) });
const { cycleAfter, nextCycle, parseDay, upcoming } = await import("../lib/schedule.ts");
const { parseCsv, rowError } = await import("../lib/csv.ts");

const d = (s: string) => parseDay(s)!;
const iso = (x: Date) => x.toISOString().slice(0, 10);
const monthly = { intervalDays: 30, repeatUnit: "months" as const };

assert.deepEqual(upcoming(d("2027-01-31"), monthly, 4).map(iso), ["2027-01-31", "2027-02-28", "2027-03-31", "2027-04-30"]);
assert.equal(iso(nextCycle(d("2027-02-28"), monthly, 31)), "2027-03-31");
assert.equal(iso(nextCycle(d("2026-12-15"), monthly)), "2027-01-15");
assert.equal(iso(nextCycle(d("2028-01-30"), monthly)), "2028-02-29");
assert.equal(iso(nextCycle(d("2026-11-30"), { intervalDays: 90, repeatUnit: "months" })), "2027-02-28");
assert.equal(iso(nextCycle(d("2027-03-15"), { intervalDays: 365, repeatUnit: "months" })), "2028-03-15");
assert.equal(iso(nextCycle(d("2026-12-25"), { intervalDays: 30 })), "2027-01-24");
assert.equal(iso(cycleAfter(d("2026-10-01"), { intervalDays: 30 }, d("2026-12-22"))), "2026-12-30"); // late: once, then on rhythm
assert.equal(iso(cycleAfter(d("2026-12-30"), { intervalDays: 30 }, d("2026-12-22"))), "2027-01-29"); // sent early

for (const bad of ["03/04/2027", "2027-02-30", "2027-13-01", "tomorrow", ""]) assert.equal(parseDay(bad), null, bad);

const rows = parseCsv('\uFEFFName,Email,service,Next Send Date,Plan Price\r\n"Rai, Asha",a@x.co,"12"" screen",2027-01-31,Rs 500\r\n\r\n');
assert.deepEqual(rows, [{ name: "Rai, Asha", email: "a@x.co", service: '12" screen', nextSendDate: "2027-01-31", Plan_Price: "Rs 500" }]);
assert.equal(rowError(rows[0]), null);
assert.deepEqual(parseCsv("name;email\nMei;m@x.co"), [{ name: "Mei", email: "m@x.co" }]);
assert.match(rowError({ ...rows[0], nextSendDate: "31/12/2027" })!, /not a date/);
assert.match(rowError({ name: "A", email: "nope", service: "x" })!, /not an email/);
assert.match(rowError({ email: "a@x.co" })!, /Missing name, service/);
console.log("dates and CSV: all ok");

// Friendly labels must survive the trip to the saved template and back
{
  const { fromFriendly, toFriendly } = await import("../lib/placeholders.ts");
  const names = ["name", "nextDate", "amount", "Name"];
  const saved = "Hi {{name}}, {{amount}} by {{nextDate}} {{Name}} [note]";
  if (toFriendly(saved) !== "Hi [Name], [amount] by [Due date] {{Name}} [note]") throw new Error("toFriendly");
  if (fromFriendly(toFriendly(saved), names) !== saved) throw new Error("fromFriendly");
  console.log("placeholders: ok");
}
