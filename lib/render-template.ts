import type { EmailBlock } from "@/types/email-blocks";
import { renderBlocksToHTML } from "./block-renderer";
import { escapeHtml, replaceTemplateVariables, textToHtml } from "./template-utils";

export interface EmailTemplate {
  _id: string;
  name: string;
  subject: string;
  body?: string;
  htmlBody?: string;
  blocks?: EmailBlock[];
  isBlockBased?: boolean;
  isHtmlMode?: boolean;
}

/** The email as HTML, or "" when the template is empty. */
export function renderTemplate(t: Omit<EmailTemplate, "_id" | "name" | "subject">, variables: Record<string, string>): string {
  // Values are data, not markup: "Tom & <Jerry>" must arrive as typed
  const safe = Object.fromEntries(Object.entries(variables).map(([k, v]) => [k, escapeHtml(String(v ?? ""))]));
  if (t.isHtmlMode) return replaceTemplateVariables(t.htmlBody ?? "", safe);
  if (t.isBlockBased) return t.blocks?.length ? renderBlocksToHTML(t.blocks, variables) : "";
  return t.body?.trim() ? replaceTemplateVariables(textToHtml(t.body), safe) : "";
}
