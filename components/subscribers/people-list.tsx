"use client";

import { useState } from "react";
import { MoreVertical, Pause, Play, Wallet } from "lucide-react";
import Modal from "@/components/ui/modal";
import MailLoader from "@/components/ui/mail-loader";
import Toast from "@/components/ui/toast";
import { FormError } from "@/components/ui/field";
import SubscriberModal from "./subscriber-modal";
import HistoryList, { type LogEntry } from "./history-list";
import { api, messageOf, useApi } from "@/lib/use-api";
import { groupIdOf, statusOf, type Person } from "@/lib/people";
import { shortDay } from "@/lib/schedule";

const TONES = { good: "bg-primary-100 text-primary-800", quiet: "bg-line text-ink", problem: "bg-red-100 text-red-800" };

type Action = "paid" | "skipped" | "pause" | "resume" | "send";
const DONE: Record<Action, (p: Person) => string> = {
  paid: (p) => `Marked as paid. Next email ${p.nextSendDate ? shortDay(p.nextSendDate) : ""}.`,
  skipped: (p) => `Skipped. Next email ${p.nextSendDate ? shortDay(p.nextSendDate) : ""}.`,
  pause: (p) => `${p.name} is paused.`,
  resume: (p) => `${p.name} is back on.`,
  send: (p) => `Sent to ${p.name}. Next email ${p.nextSendDate ? shortDay(p.nextSendDate) : ""}.`,
};

function HistoryModal({ person, onClose }: { person: Person; onClose: () => void }) {
  const { data, error } = useApi<LogEntry[]>(`/api/activity?subscriberId=${person._id}`);
  return (
    <Modal title={`History for ${person.name}`} onClose={onClose} size="lg">
      <FormError message={error} />
      {!data ? !error && <MailLoader /> : data.length ? <HistoryList entries={data} showName={false} /> : <p className="py-8 text-center text-ink-soft">Nothing has been sent yet.</p>}
    </Modal>
  );
}

export default function PeopleList({ people, pausedGroups, onChange }: { people: Person[]; pausedGroups?: Set<string>; onChange: () => void }) {
  const [editing, setEditing] = useState<Person | null>(null);
  const [history, setHistory] = useState<Person | null>(null);
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const run = async (person: Person, work: () => Promise<string>) => {
    setBusy(person._id);
    try {
      setToast({ message: await work(), type: "success" });
    } catch (e) {
      setToast({ message: messageOf(e), type: "error" });
    }
    setBusy("");
    onChange();
  };
  const act = (person: Person, action: Action) => {
    if (action === "send" && !confirm(`Email ${person.name} at ${person.email} now? This counts as their next reminder.`)) return;
    run(person, async () => DONE[action](await api<Person>(`/api/subscribers/${person._id}/action`, "POST", { action })));
  };
  const remove = (person: Person) => {
    if (!confirm(`Delete ${person.name}? This can't be undone.`)) return;
    run(person, async () => { await api(`/api/subscribers/${person._id}`, "DELETE"); return `${person.name} was deleted.`; });
  };

  return (
    <>
      <ul className="space-y-3">
        {people.map((p) => {
          const status = statusOf(p, !pausedGroups?.has(groupIdOf(p)));
          const canSkip = !!p.nextSendDate && !!groupIdOf(p) && !p.unsubscribedAt;
          const groupName = typeof p.groupId === "object" ? p.groupId?.name : undefined;
          return (
            <li key={p._id} className={`rounded-[20px] bg-white p-4 ring-1 ring-line sm:p-5 ${busy === p._id ? "opacity-60" : ""}`}>
              <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,220px)_264px] md:items-center md:gap-6">
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-bold">{p.name}</p>
                  <p className="truncate text-sm text-ink-soft">{p.email}</p>
                  <p className="truncate text-sm">{p.service}{groupName && <span className="text-ink-soft"> in {groupName}</span>}</p>
                </div>
                <div>
                  <span className={`chip text-sm ${TONES[status.tone]}`}>{status.label}</span>
                  {status.detail && <p className="mt-1 break-words text-sm text-ink-soft">{status.detail}</p>}
                </div>
                <div className="flex items-center gap-2 md:justify-end">
                  {status.label.startsWith("Needs") ? (
                    <button type="button" className="btn-primary flex-1 md:flex-none" onClick={() => setEditing(p)}>Fix this</button>
                  ) : canSkip && (
                    <button type="button" disabled={!!busy} className="btn-secondary flex-1 md:flex-none" onClick={() => act(p, "paid")} title="No email this time. Moves to the next date.">
                      <Wallet className="h-4 w-4" aria-hidden="true" /> Paid
                    </button>
                  )}
                  {!p.unsubscribedAt && (p.isActive === false ? (
                    <button type="button" disabled={!!busy} className="btn-secondary flex-1 md:flex-none" onClick={() => act(p, "resume")}><Play className="h-4 w-4" aria-hidden="true" /> Resume</button>
                  ) : (
                    <button type="button" disabled={!!busy} className="btn-secondary flex-1 md:flex-none" onClick={() => act(p, "pause")}><Pause className="h-4 w-4" aria-hidden="true" /> Pause</button>
                  ))}
                  <details name="person-menu" className="relative ml-auto md:ml-0" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false; }}
                    onClick={(e) => { if ((e.target as HTMLElement).closest("[data-item]")) e.currentTarget.open = false; }}
                    onKeyDown={(e) => { if (e.key === "Escape") { e.currentTarget.open = false; e.currentTarget.querySelector("summary")?.focus(); } }}>
                    <summary className="btn-icon cursor-pointer list-none [&::-webkit-details-marker]:hidden" aria-label={`More for ${p.name}`}><MoreVertical className="h-5 w-5" /></summary>
                    <div className="fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 lg:absolute lg:inset-x-auto lg:bottom-auto lg:right-0 lg:top-12 lg:z-20 lg:w-52 rounded-xl bg-white p-1.5 shadow-[0_12px_32px_rgb(27_23_64/0.18)] ring-1 ring-line">
                      {([
                        ["Edit", () => setEditing(p), true],
                        ["History", () => setHistory(p), true],
                        ["Send now", () => act(p, "send"), canSkip && p.isActive !== false],
                        ["Skip this one", () => act(p, "skipped"), canSkip],
                        ["Delete", () => remove(p), true],
                      ] as const).filter(([, , show]) => show).map(([label, onClick]) => (
                        <button key={label} type="button" data-item tabIndex={0} onClick={onClick}
                          className={`block min-h-[44px] w-full rounded-lg px-3 text-left font-medium hover:bg-primary-50 ${label === "Delete" ? "text-red-700" : ""}`}>{label}</button>
                      ))}
                    </div>
                  </details>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {editing && <SubscriberModal subscriber={editing} onClose={(saved) => { setEditing(null); if (saved) onChange(); }} />}
      {history && <HistoryModal person={history} onClose={() => setHistory(null)} />}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </>
  );
}
