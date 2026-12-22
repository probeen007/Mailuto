import Modal from "@/components/ui/modal";
import EmailFrame from "./email-frame";
import { renderTemplate, type EmailTemplate } from "@/lib/render-template";
import { replaceTemplateVariables } from "@/lib/template-utils";
import { sampleVariables } from "@/lib/sample";

export default function TemplatePreview({ template, onClose }: { template: EmailTemplate; onClose: () => void }) {
  const sample = sampleVariables();
  const html = renderTemplate(template, sample);
  return (
    <Modal title={template.name} description="Shown with example details" onClose={onClose} size="lg">
      <p className="mb-3 break-words text-lg font-semibold">{replaceTemplateVariables(template.subject, sample)}</p>
      {html ? <EmailFrame html={html} /> : <p className="text-ink-soft">This template is empty.</p>}
    </Modal>
  );
}
