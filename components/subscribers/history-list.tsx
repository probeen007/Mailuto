"use client";

import { useState } from "react";
import { CircleCheck, CircleX, Clock, SkipForward, Wallet } from "lucide-react";
import EmailFrame from "@/components/templates/email-frame";

export interface LogEntry {
  _id: string;
  name: string;
  email: string;
  status: "sending" | "sent" | "failed" | "paid" | "skipped";
  subject?: string;
  body?: string;
  error?: string;
  createdAt: string;
}

const LOOK = {
  sent: { label: "Sent", Icon: CircleCheck, color: "text-green-700" },
  failed: { label: "Not sent", Icon: CircleX, color: "text-red-700" },
  sending: { label: "Not confirmed", Icon: Clock, color: "text-accent-700" },
  paid: { label: "Paid, no email", Icon: Wallet, color: "text-primary-700" },
  skipped: { label: "Skipped", Icon: SkipForward, color: "text-ink-soft" },
};

const when = (iso: string) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });

/** What happened, newest first. A sent email opens to show exactly what the person received. */
export default function HistoryList({ entries, showName = true }: { entries: LogEntry[]; showName?: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ul className="space-y-2">
      {entries.map((e) => {
        const { label, Icon, color } = LOOK[e.status];
        const isOpen = open === e._id;
        return (
          <li key={e._id} className="rounded-xl bg-white p-4 ring-1 ring-line">
            <div className="flex items-start gap-3">
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${color}`} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{label}{showName && <span className="font-normal"> to {e.name}</span>}</p>
                {e.subject && <p className="break-words text-sm">{e.subject}</p>}
                {e.error && <p className="break-words text-sm text-red-700">{e.error}</p>}
                {e.status === "sending" && <p className="text-sm text-ink-soft">The run stopped halfway, so this email may not have gone out.</p>}
                <p className="mt-0.5 break-words text-sm text-ink-soft">{when(e.createdAt)}{e.subject && `, ${e.email}`}</p>
              </div>
              {e.body && <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : e._id)} className="btn-secondary shrink-0 text-sm">{isOpen ? "Hide" : "View"}</button>}
            </div>
            {isOpen && e.body && <EmailFrame html={e.body} className="mt-4" />}
          </li>
        );
      })}
    </ul>
  );
}
