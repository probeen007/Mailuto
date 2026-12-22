"use client";

import { useState } from "react";
import { Reorder, useDragControls } from "framer-motion";
import { AlignJustify, ArrowDown, ArrowUp, ChevronDown, GripVertical, Image as ImageIcon, Minus, MousePointer, Trash2, Type } from "lucide-react";
import { Field } from "@/components/ui/field";
import { fromFriendly, toFriendly } from "@/lib/placeholders";
import type { EmailBlock } from "@/types/email-blocks";

type BlockType = EmailBlock["type"];
const KINDS: Record<BlockType, { label: string; Icon: typeof Type }> = {
  text: { label: "Text", Icon: Type },
  image: { label: "Picture", Icon: ImageIcon },
  button: { label: "Button", Icon: MousePointer },
  spacer: { label: "Space", Icon: Minus },
  divider: { label: "Line", Icon: AlignJustify },
};
const DRAG = "application/x-mailuto-block";

export function createBlock(type: BlockType, order = 0): EmailBlock {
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
    case "text": return toFriendly(b.content) || "Empty text";
    case "image": return b.altText || (b.imageUrl ? "Picture" : "Picture without a link");
    case "button": return toFriendly(b.label) || "Button";
    case "spacer": return `Space, ${b.height}px`;
    case "divider": return "Line";
  }
}

export default function BlockEditor({ blocks, names, onChange }: { blocks: EmailBlock[]; names: string[]; onChange: (blocks: EmailBlock[]) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const commit = (next: EmailBlock[]) => onChange(next.map((b, order) => ({ ...b, order })));

  const add = (type: BlockType, at = blocks.length) => {
    const block = createBlock(type);
    commit([...blocks.slice(0, at), block, ...blocks.slice(at)]);
    setOpen(block.id);
  };
  const move = (i: number, by: number) => {
    const next = [...blocks];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    commit(next);
  };
  // A new piece lands above or below the block it is dropped on
  const drop = (e: React.DragEvent) => {
    const type = e.dataTransfer.getData(DRAG) as BlockType;
    setOver(false);
    if (!KINDS[type]) return;
    e.preventDefault();
    const rows = Array.from(e.currentTarget.querySelectorAll("[data-block]"), (el) => el.getBoundingClientRect());
    const at = rows.findIndex((r) => e.clientY < r.top + r.height / 2);
    add(type, at === -1 ? blocks.length : at);
  };

  return (
    <div>
      <p className="label">Add a piece</p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {(Object.keys(KINDS) as BlockType[]).map((type) => {
          const { label, Icon } = KINDS[type];
          return (
            <button key={type} type="button" draggable onDragStart={(e) => e.dataTransfer.setData(DRAG, type)} onClick={() => add(type)} aria-label={`Add ${label}`}
              className="flex min-h-[64px] cursor-grab flex-col items-center justify-center gap-1 rounded-xl bg-primary-100 text-sm font-semibold transition-colors hover:bg-primary-200 active:cursor-grabbing">
              <Icon className="h-5 w-5 text-primary-700" aria-hidden="true" />{label}
            </button>
          );
        })}
      </div>

      <div onDragOver={(e) => { if (e.dataTransfer.types.includes(DRAG)) { e.preventDefault(); setOver(true); } }}
        onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false); }} onDrop={drop}
        className={`mt-3 rounded-[20px] border-2 border-dashed p-2 transition-colors ${over ? "border-primary-600 bg-primary-50" : "border-primary-300"}`}>
        {blocks.length > 0 && (
          <Reorder.Group as="ul" axis="y" values={blocks.map((b) => b.id)} onReorder={(ids: string[]) => commit(ids.map((id) => blocks.find((b) => b.id === id)!))} className="space-y-2">
            {blocks.map((block, i) => (
              <Row key={block.id} block={block} names={names} isOpen={open === block.id} isFirst={i === 0} isLast={i === blocks.length - 1}
                onToggle={() => setOpen(open === block.id ? null : block.id)} onMove={(by) => move(i, by)}
                onRemove={() => commit(blocks.filter((b) => b.id !== block.id))}
                set={(changes) => onChange(blocks.map((b) => (b.id === block.id ? ({ ...b, ...changes } as EmailBlock) : b)))} />
            ))}
          </Reorder.Group>
        )}
        <p className="px-2 py-3 text-center text-sm text-ink-soft">{blocks.length ? "Drag a piece here, or tap it to add it at the end." : "Drag a piece here to start, or just tap one."}</p>
      </div>
    </div>
  );
}

interface RowProps { block: EmailBlock; names: string[]; isOpen: boolean; isFirst: boolean; isLast: boolean; onToggle: () => void; onMove: (by: number) => void; onRemove: () => void; set: (changes: object) => void }

function Row({ block, names, isOpen, isFirst, isLast, onToggle, onMove, onRemove, set }: RowProps) {
  const controls = useDragControls();
  const { label, Icon } = KINDS[block.type];
  return (
    <Reorder.Item as="li" value={block.id} data-block dragListener={false} dragControls={controls}
      className={`relative rounded-xl bg-white ring-1 ${isOpen ? "ring-2 ring-primary-600" : "ring-line"}`}>
      <div className="flex items-center pr-1">
        {/* Dragging has a keyboard twin: the Move buttons inside the open block */}
        <span onMouseDown={(e) => e.preventDefault()} onPointerDown={(e) => controls.start(e)} title="Drag to move" className="grid h-12 w-10 shrink-0 select-none cursor-grab touch-none place-items-center text-ink-soft active:cursor-grabbing"><GripVertical className="h-5 w-5" aria-hidden="true" /></span>
        <button type="button" aria-expanded={isOpen} onClick={onToggle} className="flex min-h-[48px] min-w-0 flex-1 items-center gap-2.5 pr-2 text-left">
          <Icon className="h-4 w-4 shrink-0 text-primary-700" aria-hidden="true" />
          <span className="truncate text-sm font-medium">{summary(block)}</span>
          <ChevronDown className={`ml-auto h-4 w-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
        <button type="button" className="btn-icon" onClick={onRemove} aria-label={`Remove ${label}`}><Trash2 className="h-4 w-4" /></button>
      </div>
      {isOpen && (
        <div className="grid gap-4 border-t border-line p-4 sm:grid-cols-2">
          <Settings block={block} names={names} set={set} />
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button type="button" className="btn-secondary text-sm" disabled={isFirst} onClick={() => onMove(-1)}><ArrowUp className="h-4 w-4" aria-hidden="true" /> Move up</button>
            <button type="button" className="btn-secondary text-sm" disabled={isLast} onClick={() => onMove(1)}><ArrowDown className="h-4 w-4" aria-hidden="true" /> Move down</button>
          </div>
        </div>
      )}
    </Reorder.Item>
  );
}

const number = (e: React.ChangeEvent<HTMLInputElement>, fallback: number) => (Number.isFinite(e.target.valueAsNumber) ? e.target.valueAsNumber : fallback);

function Settings({ block, names, set }: { block: EmailBlock; names: string[]; set: (changes: object) => void }) {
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
          <Field label="Text" className="sm:col-span-2">
            <textarea data-vars="body" className="input" rows={5} value={toFriendly(block.content)} onChange={(e) => set({ content: fromFriendly(e.target.value, names) })} />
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
          <Field label="Button text"><input data-vars="label" className="input" required maxLength={50} value={toFriendly(block.label)} onChange={(e) => set({ label: fromFriendly(e.target.value, names) })} /></Field>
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
