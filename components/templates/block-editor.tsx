"use client";

import { useState } from "react";
import { AlignJustify, ArrowDown, ArrowUp, ChevronDown, Image as ImageIcon, Minus, MousePointer, Trash2, Type } from "lucide-react";
import { Field } from "@/components/ui/field";
import type { EmailBlock } from "@/types/email-blocks";

type BlockType = EmailBlock["type"];
const KINDS: Record<BlockType, { label: string; Icon: typeof Type }> = {
  text: { label: "Text", Icon: Type },
  image: { label: "Picture", Icon: ImageIcon },
  button: { label: "Button", Icon: MousePointer },
  spacer: { label: "Space", Icon: Minus },
  divider: { label: "Line", Icon: AlignJustify },
};

function createBlock(type: BlockType, order: number): EmailBlock {
  const base = { id: `block-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`, order };
  switch (type) {
    case "text": return { ...base, type, content: "", fontSize: 16, fontWeight: "normal", textAlign: "left", color: "#333333" };
    case "image": return { ...base, type, imageUrl: "", altText: "", width: 600, alignment: "center" };
    case "button": return { ...base, type, label: "Pay now", url: "", backgroundColor: "#5b36ee", textColor: "#ffffff", alignment: "center" };
    case "spacer": return { ...base, type, height: 30 };
    case "divider": return { ...base, type, color: "#dddddd", thickness: 1 };
  }
}

function summary(b: EmailBlock): string {
  switch (b.type) {
    case "text": return b.content || "Empty text";
    case "image": return b.altText || (b.imageUrl ? "Picture" : "Picture without a link");
    case "button": return b.label || "Button";
    case "spacer": return `Space, ${b.height}px`;
    case "divider": return "Line";
  }
}

export default function BlockEditor({ blocks, onChange }: { blocks: EmailBlock[]; onChange: (blocks: EmailBlock[]) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const commit = (next: EmailBlock[]) => onChange(next.map((b, order) => ({ ...b, order })));

  const add = (type: BlockType) => {
    const block = createBlock(type, blocks.length);
    commit([...blocks, block]);
    setOpen(block.id);
  };
  const move = (i: number, by: number) => {
    const next = [...blocks];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    commit(next);
  };
  const update = (id: string, changes: object) => onChange(blocks.map((b) => (b.id === id ? ({ ...b, ...changes } as EmailBlock) : b)));

  return (
    <div>
      <p className="label">Email content</p>
      {blocks.length > 0 && (
        <ul className="mb-3 space-y-2">
          {blocks.map((block, i) => {
            const { label, Icon } = KINDS[block.type];
            const isOpen = open === block.id;
            return (
              <li key={block.id} className={`rounded-xl bg-white ring-1 ${isOpen ? "ring-2 ring-primary-600" : "ring-line"}`}>
                <div className="flex items-center pr-1">
                  <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : block.id)} className="flex min-h-[48px] min-w-0 flex-1 items-center gap-2.5 px-3 text-left">
                    <Icon className="h-4 w-4 shrink-0 text-primary-700" aria-hidden="true" />
                    <span className="truncate text-sm font-medium">{summary(block)}</span>
                    <ChevronDown className={`ml-auto h-4 w-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                  <button type="button" className="btn-icon w-9 disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${label} up`}><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" className="btn-icon w-9 disabled:opacity-30" disabled={i === blocks.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${label} down`}><ArrowDown className="h-4 w-4" /></button>
                  <button type="button" className="btn-icon w-9" onClick={() => commit(blocks.filter((b) => b.id !== block.id))} aria-label={`Remove ${label}`}><Trash2 className="h-4 w-4" /></button>
                </div>
                {isOpen && <div className="grid gap-4 border-t border-line p-4 sm:grid-cols-2"><Settings block={block} set={(c) => update(block.id, c)} /></div>}
              </li>
            );
          })}
        </ul>
      )}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {(Object.keys(KINDS) as BlockType[]).map((type) => {
          const { label, Icon } = KINDS[type];
          return (
            <button key={type} type="button" onClick={() => add(type)} aria-label={`Add ${label}`}
              className="flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-primary-300 text-sm font-semibold hover:bg-primary-50">
              <Icon className="h-5 w-5 text-primary-700" aria-hidden="true" />{label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const number = (e: React.ChangeEvent<HTMLInputElement>, fallback: number) => (Number.isFinite(e.target.valueAsNumber) ? e.target.valueAsNumber : fallback);

function Settings({ block, set }: { block: EmailBlock; set: (changes: object) => void }) {
  const align = (key: "textAlign" | "alignment", value = "left") => (
    <Field label="Position">
      <select className="input" value={value} onChange={(e) => set({ [key]: e.target.value })}>
        <option value="left">Left</option><option value="center">Center</option><option value="right">Right</option>
      </select>
    </Field>
  );
  const color = (label: string, key: string, value: string) => (
    <Field label={label}><input type="color" className="input px-1.5" value={value} onChange={(e) => set({ [key]: e.target.value })} /></Field>
  );

  switch (block.type) {
    case "text":
      return (
        <>
          <Field label="Text" hint="You can type placeholders like {{name}}." className="sm:col-span-2">
            <textarea className="input" rows={4} value={block.content} onChange={(e) => set({ content: e.target.value })} />
          </Field>
          <Field label="Size"><input type="number" className="input" min={12} max={32} value={block.fontSize ?? 16} onChange={(e) => set({ fontSize: number(e, 16) })} /></Field>
          <Field label="Style">
            <select className="input" value={block.fontWeight ?? "normal"} onChange={(e) => set({ fontWeight: e.target.value })}><option value="normal">Normal</option><option value="bold">Bold</option></select>
          </Field>
          {align("textAlign", block.textAlign)}
          {color("Color", "color", block.color ?? "#333333")}
        </>
      );
    case "image":
      return (
        <>
          <Field label="Picture link" hint="Must start with https://" className="sm:col-span-2">
            <input type="url" className="input" required pattern="https://.*" placeholder="https://" value={block.imageUrl} onChange={(e) => set({ imageUrl: e.target.value })} />
          </Field>
          <Field label="Describe the picture" hint="Shown when pictures are blocked." className="sm:col-span-2">
            <input className="input" value={block.altText} onChange={(e) => set({ altText: e.target.value })} />
          </Field>
          <Field label="Width in pixels"><input type="number" className="input" min={50} max={600} value={block.width ?? 600} onChange={(e) => set({ width: number(e, 600) })} /></Field>
          {align("alignment", block.alignment ?? "center")}
          <Field label="Opens this link (optional)" className="sm:col-span-2">
            <input className="input" inputMode="url" placeholder="https://" value={block.linkUrl ?? ""} onChange={(e) => set({ linkUrl: e.target.value })} />
          </Field>
        </>
      );
    case "button":
      return (
        <>
          <Field label="Button text"><input className="input" required maxLength={50} value={block.label} onChange={(e) => set({ label: e.target.value })} /></Field>
          <Field label="Opens this link"><input className="input" required inputMode="url" placeholder="https://" value={block.url} onChange={(e) => set({ url: e.target.value })} /></Field>
          {color("Button color", "backgroundColor", block.backgroundColor ?? "#007bff")}
          {color("Text color", "textColor", block.textColor ?? "#ffffff")}
          {align("alignment", block.alignment ?? "center")}
        </>
      );
    case "spacer":
      return <Field label={`Height: ${block.height}px`} className="sm:col-span-2"><input type="range" className="w-full accent-primary-600" min={10} max={100} step={5} value={block.height} onChange={(e) => set({ height: e.target.valueAsNumber })} /></Field>;
    case "divider":
      return (
        <>
          {color("Color", "color", block.color ?? "#dddddd")}
          <Field label="Thickness"><input type="number" className="input" min={1} max={5} value={block.thickness ?? 1} onChange={(e) => set({ thickness: number(e, 1) })} /></Field>
        </>
      );
  }
}
