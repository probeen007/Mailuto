"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import Modal, { ModalActions } from "@/components/ui/modal";
import { Field, FormError } from "@/components/ui/field";
import { api, messageOf, useApi } from "@/lib/use-api";
import { groupIdOf, type Person } from "@/lib/people";
import { parseDay, shortDay, upcoming } from "@/lib/schedule";
import type { Group } from "@/components/groups/group-modal";

const day = (iso?: string) => iso?.slice(0, 10) ?? "";

export default function SubscriberModal({ subscriber, onClose, defaultGroupId = "" }: { subscriber?: Person | null; onClose: (saved?: boolean) => void; defaultGroupId?: string }) {
  const { data: groups } = useApi<Group[]>("/api/groups");
  const [form, setForm] = useState({
    name: subscriber?.name ?? "",
    email: subscriber?.email ?? "",
    service: subscriber?.service ?? "",
    groupId: subscriber ? groupIdOf(subscriber) : defaultGroupId,
    nextDate: day(subscriber?.nextDate),
    nextSendDate: day(subscriber?.nextSendDate),
    isActive: subscriber?.isActive ?? true,
  });
  const [extras, setExtras] = useState(Object.entries(subscriber?.customVariables ?? {}));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [key]: e.target.value });

  const group = groups?.find((g) => g._id === form.groupId);
  const first = parseDay(form.nextSendDate || form.nextDate);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api(subscriber ? `/api/subscribers/${subscriber._id}` : "/api/subscribers", subscriber ? "PUT" : "POST", {
        ...form,
        customVariables: Object.fromEntries(extras.filter(([k]) => k)),
      });
      onClose(true);
    } catch (err) {
      setError(messageOf(err));
      setBusy(false);
    }
  };

  return (
    <Modal title={subscriber ? `Edit ${subscriber.name}` : "Add a subscriber"} onClose={() => onClose()}>
      <form onSubmit={save} className="space-y-5">
        <FormError message={error} />
        <Field label="Name"><input className="input" required maxLength={100} autoComplete="off" value={form.name} onChange={set("name")} /></Field>
        <Field label="Email"><input type="email" className="input" required spellCheck={false} autoComplete="off" value={form.email} onChange={set("email")} /></Field>
        <Field label="What is it for?"><input className="input" required maxLength={100} value={form.service} onChange={set("service")} placeholder="Web hosting, rent, gym pass" /></Field>
        <Field label="Group" hint={groups?.length === 0 ? "You have no groups yet. You can add one later." : "The group decides which email they get, and how often."}>
          <select className="input" value={form.groupId} onChange={set("groupId")}>
            <option value="">No group yet</option>
            {groups?.map((g) => <option key={g._id} value={g._id}>{g.name}</option>)}
          </select>
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Next email on"><input type="date" className="input" value={form.nextSendDate} onChange={set("nextSendDate")} /></Field>
          <Field label="Due date (optional)" hint="The date shown in the email."><input type="date" className="input" value={form.nextDate} onChange={set("nextDate")} /></Field>
        </div>
        {group && first && (
          <p className="rounded-lg bg-primary-50 p-3 text-sm">
            <span className="font-semibold">Next emails: </span>{upcoming(first, group, 3).map(shortDay).join("; ")}
          </p>
        )}
        <details open={extras.length > 0}>
          <summary className="min-h-[44px] cursor-pointer py-2.5 font-semibold text-primary-700">Extra details for the email</summary>
          <p className="mb-3 text-sm text-ink-soft">Add something only this person has, such as an amount. You can then use it in any email.</p>
          <div className="space-y-2">
            {extras.map(([k, v], i) => (
              <div key={i} className="flex gap-2">
                <input className="input min-w-0" aria-label="Detail name" placeholder="amount" value={k} onChange={(e) => setExtras(extras.map((x, j) => (j === i ? [e.target.value.replace(/\W/g, ""), x[1]] : x)))} />
                <input className="input min-w-0" aria-label="Detail value" placeholder="Rs 500" value={v} onChange={(e) => setExtras(extras.map((x, j) => (j === i ? [x[0], e.target.value] : x)))} />
                <button type="button" className="btn-icon shrink-0" aria-label={`Remove ${k || "detail"}`} onClick={() => setExtras(extras.filter((_, j) => j !== i))}><X className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          <button type="button" className="btn-secondary mt-2" onClick={() => setExtras([...extras, ["", ""]])}><Plus className="h-4 w-4" aria-hidden="true" /> Add a detail</button>
        </details>
        <ModalActions>
          <button type="button" onClick={() => onClose()} className="btn-secondary">Cancel</button>
          <button className="btn-primary" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        </ModalActions>
      </form>
    </Modal>
  );
}
