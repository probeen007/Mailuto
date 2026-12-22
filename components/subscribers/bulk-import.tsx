"use client";

import { useState } from "react";
import { Download, Upload } from "lucide-react";
import Modal, { ModalActions } from "@/components/ui/modal";
import { Field, FormError } from "@/components/ui/field";
import { api, messageOf, useApi } from "@/lib/use-api";
import { CSV_FIELDS, MAX_ROWS, parseCsv, rowError, type CsvRow } from "@/lib/csv";
import type { Group } from "@/components/groups/group-modal";

interface Result { success: number; failed: number; errors: { row: number; email: string; error: string }[] }

/** A ready-to-edit sheet with real future dates, one extra column and one quoted value. */
function sampleSheet() {
  const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
  return "\uFEFF" + [
    "name,email,service,nextSendDate,nextDate,amount",
    `Asha Rai,asha@example.com,Web hosting,${day(7)},${day(14)},"Rs 4,500"`,
    `Bikram Shah,bikram@example.com,Gym pass,${day(10)},${day(12)},"Rs 1,200"`,
    `Asha Rai,asha@example.com,Domain name,${day(30)},${day(37)},"Rs 1,800"`,
  ].join("\r\n");
}

export default function BulkImport({ onClose, defaultGroupId = "" }: { onClose: (saved?: boolean) => void; defaultGroupId?: string }) {
  const { data: groups } = useApi<Group[]>("/api/groups");
  const [groupId, setGroupId] = useState(defaultGroupId);
  const [rows, setRows] = useState<CsvRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  const problems = rows.flatMap((r, i) => { const e = rowError(r); return e ? [{ row: i + 1, email: r.email, error: e }] : []; });
  const good = rows.length - problems.length;
  const extra = Object.keys(rows[0] ?? {}).filter((k) => !CSV_FIELDS.includes(k));
  const noDate = rows.filter((r) => !rowError(r) && !r.nextSendDate && !r.nextDate).length;

  const download = () => {
    const url = URL.createObjectURL(new Blob([sampleSheet()], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "mailuto-sample.csv" }).click();
    URL.revokeObjectURL(url);
  };

  const read = async (file?: File) => {
    setRows([]);
    setError("");
    if (!file) return;
    if (/\.(xlsx?|numbers|ods)$/i.test(file.name)) return setError("That is a spreadsheet file. In Excel or Google Sheets, save or download it as CSV first.");
    if (file.size > 2_000_000) return setError("That file is over 2 MB. Split it into smaller files.");
    const parsed = parseCsv(await file.text());
    if (!parsed.length) return setError("No rows found. The first line must hold the column names.");
    const missing = ["name", "email", "service"].filter((f) => !(f in parsed[0]));
    if (missing.length) return setError(`Missing column: ${missing.join(", ")}. Check the first line, or start from the sample sheet.`);
    if (parsed.length > MAX_ROWS) return setError(`That file has ${parsed.length} rows. The limit is ${MAX_ROWS} at a time.`);
    setRows(parsed);
  };

  const run = async () => {
    setBusy(true);
    setError("");
    try {
      setResult(await api<Result>("/api/subscribers/bulk-import", "POST", { csvData: rows, groupId }));
    } catch (e) {
      setError(messageOf(e));
    }
    setBusy(false);
  };

  const list = (items: Result["errors"]) => (
    <ul className="max-h-48 space-y-1.5 overflow-y-auto rounded-xl bg-red-50 p-3 text-sm text-red-900">
      {items.map((p) => <li key={p.row}><span className="font-semibold">Row {p.row}</span>{p.email && ` (${p.email})`}: {p.error}</li>)}
    </ul>
  );

  if (result) {
    return (
      <Modal title="Import finished" onClose={() => onClose(true)}>
        <p className="text-lg"><span className="font-bold">{result.success}</span> added{result.failed > 0 && <>, <span className="font-bold">{result.failed}</span> left out</>}.</p>
        {result.errors.length > 0 && <div className="mt-4">{list(result.errors)}</div>}
        <ModalActions><button className="btn-primary" onClick={() => onClose(true)}>Done</button></ModalActions>
      </Modal>
    );
  }

  return (
    <Modal title="Import a list" description="Bring people in from Excel, Google Sheets or any CSV file." onClose={() => onClose()} size="lg">
      <div className="space-y-6">
        <FormError message={error} />
        <div className="rounded-[20px] bg-primary-50 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-bold">Start from the sample sheet</h3>
              <p className="text-sm text-ink-soft">Open it, replace the examples, save it as CSV.</p>
            </div>
            <button type="button" onClick={download} className="btn-secondary shrink-0"><Download className="h-4 w-4" aria-hidden="true" /> Download sample</button>
          </div>
          <dl className="mt-4 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
            {[["name, email, service", "Needed for every row."], ["nextSendDate", "When the first email goes out, like 2027-01-31."], ["nextDate", "The due date shown in the email. Optional."], ["any other column", "Becomes a placeholder. A column named amount gives you {{amount}}."]].map(([k, v]) => (
              <div key={k} className="contents"><dt><span className="token">{k}</span></dt><dd className="-mt-1 mb-1 text-ink-soft sm:m-0">{v}</dd></div>
            ))}
          </dl>
        </div>

        <Field label="Add them to this group" hint={groups?.length === 0 ? "Create a group first, so they have an email to receive." : undefined}>
          <select className="input" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
            <option value="">Choose a group</option>
            {groups?.map((g) => <option key={g._id} value={g._id}>{g.name}</option>)}
          </select>
        </Field>
        <Field label="Your CSV file">
          <input type="file" accept=".csv,.txt,text/csv" onChange={(e) => read(e.target.files?.[0])}
            className="input h-auto py-2.5 file:mr-3 file:rounded-lg file:border-0 file:bg-primary-100 file:px-3 file:py-1.5 file:font-semibold file:text-primary-800" />
        </Field>

        {rows.length > 0 && (
          <div className="space-y-3">
            <p className="font-semibold">{good} ready to import{problems.length > 0 && `, ${problems.length} with a problem`}</p>
            <div className="overflow-x-auto rounded-xl ring-1 ring-line">
              <table className="w-full text-left text-sm">
                <thead className="bg-paper"><tr>{["name", "email", "service", "nextSendDate", ...extra].map((h) => <th key={h} className="whitespace-nowrap px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
                <tbody>{rows.slice(0, 4).map((r, i) => <tr key={i} className="border-t border-line">{["name", "email", "service", "nextSendDate", ...extra].map((h) => <td key={h} className="whitespace-nowrap px-3 py-2">{r[h] || (h === "nextSendDate" && r.nextDate) || "-"}</td>)}</tr>)}</tbody>
              </table>
            </div>
            {rows.length > 4 && <p className="text-sm text-ink-soft">Showing the first 4 of {rows.length} rows.</p>}
            {noDate > 0 && <p className="rounded-xl bg-accent-100 p-3 text-sm text-accent-900">{noDate} {noDate === 1 ? "row has" : "rows have"} no date, so nothing is sent until you add one.</p>}
            {problems.length > 0 && list(problems)}
          </div>
        )}
      </div>
      <ModalActions>
        <button type="button" onClick={() => onClose()} className="btn-secondary">Cancel</button>
        <button type="button" onClick={run} disabled={busy || !good || !groupId} className="btn-primary"><Upload className="h-4 w-4" aria-hidden="true" /> {busy ? "Importing…" : good ? `Import ${good}` : "Import"}</button>
      </ModalActions>
    </Modal>
  );
}
