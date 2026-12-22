const PLACEHOLDER = /\{\{\s*([^{}]+?)\s*\}\}/g;

/** Fills {{placeholders}} in one pass, so a value that contains {{...}} or $& stays as typed. */
export function replaceTemplateVariables(template: string, variables: Record<string, string>): string {
  return (template ?? '').replace(PLACEHOLDER, (match, key) =>
    Object.prototype.hasOwnProperty.call(variables, key) ? String(variables[key] ?? '') : match);
}

/** Names used in the text that have no value. */
export const missingVariables = (text: string, variables: Record<string, string>): string[] =>
  Array.from(new Set(Array.from(text.matchAll(PLACEHOLDER), (m) => m[1]))).filter((k) => !Object.prototype.hasOwnProperty.call(variables, k));

export const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Plain text keeps its line breaks in the email. Text that already contains HTML is left alone. */
export function textToHtml(text: string): string {
  if (/<\/?[a-z][^>]*>/i.test(text)) return text;
  return `<div style="font:16px/1.6 Arial,sans-serif;color:#222222">${escapeHtml(text).replace(/\r?\n/g, '<br>')}</div>`;
}
