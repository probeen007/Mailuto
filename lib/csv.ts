import { parseDay } from "./schedule";

export type CsvRow = Record<string, string>;
export const MAX_ROWS = 1000;
export const CSV_FIELDS = ["name", "email", "service", "nextDate", "nextSendDate", "groupName"];

/** Reads quoted fields, commas and line breaks inside quotes, Excel's BOM, and ; or tab separators. */
export function parseCsv(text: string): CsvRow[] {
  text = text.replace(/^\uFEFF/, "");
  const firstLine = text.slice(0, text.search(/\r?\n|$/));
  const sep = [",", ";", "\t"].sort((a, b) => firstLine.split(b).length - firstLine.split(a).length)[0];

  const rows: string[][] = [[""]];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const row = rows[rows.length - 1];
    if (quoted) {
      if (c !== '"') row[row.length - 1] += c;
      else if (text[i + 1] === '"') { row[row.length - 1] += '"'; i++; }
      else quoted = false;
    } else if (c === '"' && !row[row.length - 1].trim()) { row[row.length - 1] = ""; quoted = true; }
    else if (c === sep) row.push("");
    else if (c === "\n") rows.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }

  const filled = rows.filter((r) => r.some((v) => v.trim()));
  // "Email" or "next send date" still finds its column; other columns become placeholders
  const headers = (filled.shift() ?? []).map((h) => {
    const plain = h.replace(/[\s_-]/g, "").toLowerCase();
    return CSV_FIELDS.find((f) => f.toLowerCase() === plain) ?? h.trim().replace(/\W+/g, "_");
  });
  return filled.map((r) => Object.fromEntries(headers.map((h, i) => [h, (r[i] ?? "").trim()]).filter(([h]) => h)));
}

/** Why a row can't be imported, or null. Used for the preview and again on the server. */
export function rowError(row: CsvRow): string | null {
  const missing = ["name", "email", "service"].filter((f) => !row[f]?.trim());
  if (missing.length) return `Missing ${missing.join(", ")}`;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email.trim())) return `"${row.email}" is not an email address`;
  for (const f of ["nextSendDate", "nextDate"]) {
    if (row[f] && !parseDay(row[f])) return `"${row[f]}" is not a date like 2027-01-31`;
  }
  return null;
}
