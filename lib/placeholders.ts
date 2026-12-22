// People see [Due date]; the saved template keeps {{nextDate}}
const LABELS: Record<string, string> = { name: "Name", email: "Email", service: "Service", date: "Today's date", nextDate: "Due date" };
const BUILT_IN = Object.values(LABELS);

export const labelOf = (name: string) => LABELS[name] ?? name;

/** {{nextDate}} becomes [Due date]. A detail that shares a built-in label stays as code, so it can't be mixed up. */
export const toFriendly = (text: string) =>
  text.replace(/\{\{\s*(\w+)\s*\}\}/g, (code, name) => (!LABELS[name] && BUILT_IN.includes(name) ? code : `[${labelOf(name)}]`));

/** [Due date] becomes {{nextDate}}. Other text in brackets is left alone. */
export function fromFriendly(text: string, names: string[]) {
  const byLabel = new Map(names.filter((n) => LABELS[n] || !BUILT_IN.includes(n)).map((n) => [labelOf(n), n]));
  return text.replace(/\[([^[\]]+)\]/g, (typed, label) => (byLabel.has(label) ? `{{${byLabel.get(label)}}}` : typed));
}
