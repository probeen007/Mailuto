"use client";

import { useState } from "react";
import Link from "next/link";
import Modal, { ModalActions } from "@/components/ui/modal";
import MailLoader from "@/components/ui/mail-loader";
import { Field, FormError } from "@/components/ui/field";
import { api, messageOf, useApi } from "@/lib/use-api";
import { INTERVALS, sameRepeat } from "@/lib/intervals";
import type { Repeat } from "@/lib/schedule";
import type { EmailTemplate } from "@/lib/render-template";

export interface Group extends Repeat {
  _id: string;
  name: string;
  templateId: { _id: string; name: string; subject?: string } | null;
  isActive: boolean;
  subscriberCount?: number;
}

export default function GroupModal({ group, onClose }: { group?: Group | null; onClose: (saved?: boolean) => void }) {
  const { data: templates, error: loadError } = useApi<EmailTemplate[]>("/api/templates");
  const [form, setForm] = useState({
    name: group?.name ?? "",
    templateId: group?.templateId?._id ?? "",
    intervalDays: group?.intervalDays ?? 30,
    repeatUnit: group ? group.repeatUnit ?? "days" : "months",
    isActive: group?.isActive ?? true,
  } as Repeat & { name: string; templateId: string; isActive: boolean });
  const [custom, setCustom] = useState(!INTERVALS.some((o) => sameRepeat(o, form)));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api(group ? `/api/groups/${group._id}` : "/api/groups", group ? "PUT" : "POST", form);
      onClose(true);
    } catch (err) {
      setError(messageOf(err));
      setBusy(false);
    }
  };

  const close = () => onClose();
  return (
    <Modal title={group ? "Edit group" : "New group"} description="Everyone in a group gets the same email, at the same rhythm." onClose={close}>
      {!templates ? (loadError ? <FormError message={loadError} /> : <MailLoader />) : templates.length === 0 ? (
        <div className="py-4 text-center">
          <p className="text-lg font-semibold">Write an email first</p>
          <p className="mx-auto mt-1 max-w-sm text-ink-soft">A group needs an email template to send. It takes a minute.</p>
          <Link href="/dashboard/templates" className="btn-primary mt-5">Go to templates</Link>
        </div>
      ) : (
        <form onSubmit={save} className="space-y-5">
          <FormError message={error} />
          <Field label="Group name">
            <input className="input" required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Hosting renewals" />
          </Field>
          <Field label="Email to send">
            <select className="input" required value={form.templateId} onChange={(e) => setForm({ ...form, templateId: e.target.value })}>
              <option value="">Choose a template</option>
              {templates.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
            </select>
          </Field>
          <fieldset>
            <legend className="label">Repeat</legend>
            <div className="flex flex-wrap gap-2">
              {INTERVALS.map((o) => (
                <button key={o.label} type="button" className="choice" aria-pressed={!custom && sameRepeat(o, form)}
                  onClick={() => { setCustom(false); setForm({ ...form, intervalDays: o.intervalDays, repeatUnit: o.repeatUnit }); }}>{o.label}</button>
              ))}
              <button type="button" className="choice" aria-pressed={custom} onClick={() => { setCustom(true); setForm({ ...form, repeatUnit: "days" }); }}>Every so many days</button>
            </div>
            {custom ? (
              <Field label="Days between emails" className="mt-4">
                <input type="number" className="input max-w-[140px]" required min={1} max={3650} value={form.intervalDays || ""} onChange={(e) => setForm({ ...form, intervalDays: e.target.valueAsNumber || 0 })} />
              </Field>
            ) : form.repeatUnit === "months" && <p className="hint">Keeps the same day. The 31st becomes the last day in shorter months.</p>}
          </fieldset>
          <label className="flex min-h-[44px] items-center gap-3">
            <input type="checkbox" className="h-5 w-5 accent-primary-600" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            <span><span className="font-semibold">Sending is on</span><span className="block text-sm text-ink-soft">Turn off to pause the whole group.</span></span>
          </label>
          <ModalActions>
            <button type="button" onClick={close} className="btn-secondary">Cancel</button>
            <button className="btn-primary" disabled={busy}>{busy ? "Saving…" : "Save group"}</button>
          </ModalActions>
        </form>
      )}
    </Modal>
  );
}
