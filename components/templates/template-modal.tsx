"use client";

import { useRef, useState } from "react";
import { Send } from "lucide-react";
import Modal, { ModalActions } from "@/components/ui/modal";
import Toast from "@/components/ui/toast";
import { Field, FormError, VariableChips } from "@/components/ui/field";
import BlockEditor, { createBlock } from "./block-editor";
import EmailFrame from "./email-frame";
import { api, messageOf, useApi } from "@/lib/use-api";
import { renderTemplate, type EmailTemplate } from "@/lib/render-template";
import { replaceTemplateVariables } from "@/lib/template-utils";
import { sampleVariables } from "@/lib/sample";
import { fromFriendly, labelOf, toFriendly } from "@/lib/placeholders";
import { ALLOWED_VARIABLES, type EmailBlock } from "@/types/email-blocks";
import type { Person } from "@/lib/people";

export type TemplateKind = "text" | "blocks" | "html";
export const kindOf = (t: EmailTemplate): TemplateKind => (t.isHtmlMode ? "html" : t.isBlockBased ? "blocks" : "text");

const TITLES = { text: "text email", blocks: "drag and drop email", html: "HTML email" };
const STARTER = "Hi {{name}},\n\nThis is a reminder that your {{service}} is due on {{nextDate}}.\n\nThank you!";

export default function TemplateModal({ kind, template, onClose }: { kind: TemplateKind; template?: EmailTemplate | null; onClose: (saved?: boolean) => void }) {
  const [form, setForm] = useState({
    name: template?.name ?? "",
    subject: template?.subject ?? "",
    body: template?.body || (kind === "text" && !template ? STARTER : ""),
    htmlBody: template?.htmlBody ?? "",
  });
  const [blocks, setBlocks] = useState<EmailBlock[]>(() => template?.blocks ?? (kind === "blocks" ? [{ ...createBlock("text"), content: STARTER } as EmailBlock] : []));
  const draft = JSON.stringify([form, blocks]);
  const [saved] = useState(draft);
  const cancel = () => { if (draft === saved || confirm("Close without saving your changes?")) onClose(); };
  const [busy, setBusy] = useState<"" | "save" | "test">("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const { data: people } = useApi<Person[]>("/api/subscribers");

  const bodyKey = kind === "html" ? "htmlBody" : "body";
  // Chips go into whichever text box was used last
  const formRef = useRef<HTMLFormElement>(null);
  const last = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const insert = (name: string) => {
    const el = last.current?.isConnected ? last.current : (formRef.current?.querySelector<HTMLTextAreaElement>("textarea[data-vars]") ?? formRef.current?.querySelector<HTMLInputElement>("input[data-vars]"));
    if (!el) return;
    el.focus();
    el.setRangeText(el.dataset.vars === "code" ? `{{${name}}}` : `[${labelOf(name)}]`, el.selectionStart ?? 0, el.selectionEnd ?? 0, "end");
    el.dispatchEvent(new Event("input", { bubbles: true }));
  };

  const custom = Array.from(new Set((people ?? []).flatMap((p) => Object.keys(p.customVariables ?? {}))));
  const names = Array.from(new Set([...ALLOWED_VARIABLES, ...custom]));
  const sample = sampleVariables(custom);
  const content = { body: form.body, htmlBody: form.htmlBody, blocks, isHtmlMode: kind === "html", isBlockBased: kind === "blocks" };
  const html = renderTemplate(content, sample);
  const unknown = Array.from(new Set(Array.from(`${form.subject} ${kind === "blocks" ? JSON.stringify(blocks) : form[bodyKey]}`.matchAll(/\{\{\s*(\w+)\s*\}\}/g), (m) => m[1]))).filter((v) => !names.includes(v));

  const sendTest = async () => {
    setBusy("test");
    try {
      const data = await api("/api/test-send-template", "POST", kind === "blocks" ? { subject: form.subject, blocks, isBlockBased: true } : { subject: form.subject, [bodyKey]: form[bodyKey], isHtmlMode: kind === "html" });
      setToast({ message: data.message, type: "success" });
    } catch (e) {
      setToast({ message: messageOf(e), type: "error" });
    }
    setBusy("");
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (kind === "blocks" && !blocks.length) return setError("Add at least one block first.");
    setBusy("save");
    setError("");
    const base = { name: form.name, subject: form.subject };
    const payload = kind === "blocks" ? { ...base, blocks, isBlockBased: true } : kind === "html" ? { ...base, htmlBody: form.htmlBody, isHtmlMode: true, isBlockBased: false } : { ...base, body: form.body };
    try {
      await api(template ? `/api/templates/${template._id}` : "/api/templates", template ? "PUT" : "POST", payload);
      onClose(true);
    } catch (err) {
      setError(messageOf(err));
      setBusy("");
    }
  };

  const track = (key: "subject" | "body" | "htmlBody") => {
    const code = key === "htmlBody";
    return {
      "data-vars": code ? "code" : key,
      value: code ? form[key] : toFriendly(form[key]),
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: code ? e.target.value : fromFriendly(e.target.value, names) }),
    };
  };

  return (
    <Modal title={`${template ? "Edit" : "New"} ${TITLES[kind]}`} onClose={cancel} size="xl">
      <form ref={formRef} onSubmit={save} onFocus={(e) => { const el = e.target as HTMLElement; if (el.dataset.vars) last.current = el as HTMLInputElement; }}>
        <FormError message={error} />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="min-w-0 space-y-5">
            <Field label="Template name" hint="Only you see this.">
              <input className="input" required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Monthly reminder" />
            </Field>
            <Field label="Email subject">
              <input className="input" required maxLength={200} placeholder="Your [Service] is due on [Due date]" {...track("subject")} />
            </Field>
            <div>
              <p className="label">Fill in for each person</p>
              <VariableChips names={names} onPick={insert} />
              <p className="hint">Tap one to add it to your text. Everyone gets their own.</p>
            </div>
            {kind === "blocks" ? (
              <BlockEditor blocks={blocks} names={names} onChange={setBlocks} />
            ) : (
              <Field label={kind === "html" ? "HTML code" : "Message"}>
                <textarea required spellCheck={kind === "text"} rows={kind === "html" ? 16 : 11} {...track(bodyKey)}
                  className={`input resize-y ${kind === "html" ? "font-mono text-sm" : ""}`} placeholder={kind === "html" ? "<p>Hi {{name}}, ...</p>" : ""} />
              </Field>
            )}
            {unknown.length > 0 && (
              <p role="status" className="rounded-xl bg-accent-100 p-3 text-sm text-accent-900">
                Nobody on your list has a value for {unknown.map((u) => `"${u}"`).join(", ")}, so it would show up as typed.
              </p>
            )}
          </div>

          <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <p className="label">Preview with example details</p>
            <div className="rounded-[20px] bg-primary-100 p-3 sm:p-4">
              <p className="mb-3 break-words px-1 font-semibold">{replaceTemplateVariables(form.subject, sample) || "Your subject shows here"}</p>
              {html ? <EmailFrame html={html} /> : <p className="rounded-xl bg-white px-4 py-14 text-center text-ink-soft">Your email shows here as you build it.</p>}
            </div>
            <button type="button" onClick={sendTest} disabled={!!busy || !form.subject || !html} className="btn-secondary mt-4 w-full sm:w-auto">
              <Send className="h-4 w-4" aria-hidden="true" /> {busy === "test" ? "Sending…" : "Send a test to me"}
            </button>
          </div>
        </div>
        <ModalActions>
          <button type="button" onClick={cancel} className="btn-secondary">Cancel</button>
          <button className="btn-primary" disabled={!!busy}>{busy === "save" ? "Saving…" : "Save template"}</button>
        </ModalActions>
      </form>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </Modal>
  );
}
