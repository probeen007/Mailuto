"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import MailLoader from "@/components/ui/mail-loader";
import { FormError } from "@/components/ui/field";
import { api, messageOf } from "@/lib/use-api";

interface Result { sent: number; results: { name: string; email: string; error: string }[] }

export default function TestPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  const send = async () => {
    if (!confirm("This sends real emails to up to 50 of your active subscribers now. Continue?")) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      setResult(await api<Result>("/api/test-send", "POST"));
    } catch (e) {
      setError(messageOf(e));
    }
    setBusy(false);
  };

  return (
    <>
      <PageHeader title="Send to everyone now" description="Emails every active subscriber straight away." />
      <div className="card max-w-2xl">
        <p>These are <strong>real emails to real people</strong>, up to 50 at a time. Their next dates don&apos;t change, so they still get their normal reminder too.</p>
        <p className="mt-2 text-ink-soft">To only check how an email looks, open the template and choose &quot;Send a test to me&quot;.</p>
        <button onClick={send} disabled={busy} className="btn-danger mt-5"><Send className="h-4 w-4" aria-hidden="true" /> Email everyone now</button>
        {busy && <MailLoader label="Sending" />}
        <div className="mt-5"><FormError message={error} /></div>
        {result && (
          <div role="status">
            <p className="font-semibold">{result.results.length === 0 ? "Nobody is active in a group yet." : `${result.sent} of ${result.results.length} sent.`}</p>
            <ul className="mt-2 space-y-1 text-sm">{result.results.filter((r) => r.error).map((r) => <li key={r.email + r.name} className="text-red-700">{r.name} ({r.email}): {r.error}</li>)}</ul>
          </div>
        )}
      </div>
    </>
  );
}
