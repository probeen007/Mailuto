"use client";

import { useState } from "react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import EmptyState from "@/components/ui/empty-state";
import LoadError from "@/components/ui/load-error";
import MailLoader from "@/components/ui/mail-loader";
import Modal from "@/components/ui/modal";
import Toast from "@/components/ui/toast";
import TemplateModal, { kindOf, type TemplateKind } from "@/components/templates/template-modal";
import TemplatePreview from "@/components/templates/template-preview";
import { BlocksArt, HtmlArt, TextArt } from "@/components/art/kinds";
import { api, messageOf, useApi } from "@/lib/use-api";
import type { EmailTemplate } from "@/lib/render-template";

const KINDS: { kind: TemplateKind; label: string; text: string; Art: typeof TextArt }[] = [
  { kind: "text", label: "Just type", text: "A plain note. Quickest.", Art: TextArt },
  { kind: "blocks", label: "Build with blocks", text: "Text, pictures and buttons.", Art: BlocksArt },
  { kind: "html", label: "Paste HTML", text: "Bring a finished design.", Art: HtmlArt },
];

export default function TemplatesPage() {
  const { data: templates, error, reload } = useApi<EmailTemplate[]>("/api/templates");
  const [choosing, setChoosing] = useState(false);
  const [editing, setEditing] = useState<{ kind: TemplateKind; template?: EmailTemplate } | null>(null);
  const [preview, setPreview] = useState<EmailTemplate | null>(null);
  const [toast, setToast] = useState("");

  const remove = async (t: EmailTemplate) => {
    if (!confirm(`Delete the template "${t.name}"?`)) return;
    try {
      await api(`/api/templates/${t._id}`, "DELETE");
      reload();
    } catch (e) {
      setToast(messageOf(e));
    }
  };
  const add = <button className="btn-primary" onClick={() => setChoosing(true)}><Plus className="h-4 w-4" aria-hidden="true" /> New template</button>;

  return (
    <>
      <PageHeader title="Templates" description="Emails you write once and send again and again.">{!!templates?.length && add}</PageHeader>
      {!templates ? (error ? <LoadError message={error} onRetry={reload} /> : <MailLoader />) : templates.length === 0 ? (
        <EmptyState title="Write your first email" description="Placeholders like {{name}} are filled in for each person.">{add}</EmptyState>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {templates.map((t) => (
            <li key={t._id} className="card flex flex-col">
              <h2 className="break-words text-xl font-bold">{t.name}</h2>
              <p className="mt-1 break-words text-ink-soft">{t.subject}</p>
              <p className="mt-1 text-sm">{KINDS.find((k) => k.kind === kindOf(t))?.label}</p>
              <div className="mt-auto flex items-center gap-1 pt-5">
                <button className="btn-secondary" onClick={() => setPreview(t)}><Eye className="h-4 w-4" aria-hidden="true" /> Preview</button>
                <button className="btn-icon ml-auto" onClick={() => setEditing({ kind: kindOf(t), template: t })} aria-label={`Edit ${t.name}`}><Pencil className="h-4 w-4" /></button>
                <button className="btn-icon" onClick={() => remove(t)} aria-label={`Delete ${t.name}`}><Trash2 className="h-4 w-4" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {choosing && (
        <Modal title="How do you want to write it?" onClose={() => setChoosing(false)} size="lg">
          <div className="grid gap-3 sm:grid-cols-3">
            {KINDS.map(({ kind, label, text, Art }) => (
              <button key={kind} onClick={() => { setChoosing(false); setEditing({ kind }); }}
                className="flex items-center gap-4 rounded-xl p-3 text-left ring-1 ring-line transition-colors hover:bg-primary-50 hover:ring-primary-400 sm:flex-col sm:items-start">
                <Art className="h-20 w-28 shrink-0 sm:h-28 sm:w-full" />
                <span><span className="block font-display text-lg font-bold">{label}</span><span className="text-sm text-ink-soft">{text}</span></span>
              </button>
            ))}
          </div>
        </Modal>
      )}
      {editing && <TemplateModal {...editing} onClose={(saved) => { setEditing(null); if (saved) reload(); }} />}
      {preview && <TemplatePreview template={preview} onClose={() => setPreview(null)} />}
      {toast && <Toast message={toast} type="error" onClose={() => setToast("")} />}
    </>
  );
}
