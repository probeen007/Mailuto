import { labelOf } from "@/lib/placeholders";

/** Label, control and hint. The control sits inside the label, so clicking the label focuses it. */
export function Field({ label, hint, children, className }: { label: string; hint?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="block">
        <span className="label">{label}</span>
        {children}
      </label>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800 ring-1 ring-red-200">{message}</p>;
}

/** Details the user can click to drop into their text. */
export function VariableChips({ names, onPick }: { names: string[]; onPick: (name: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {names.map((name) => (
        <button key={name} type="button" onClick={() => onPick(name)} aria-label={`Add ${labelOf(name)}`}
          className="min-h-[36px] rounded-lg bg-primary-100 px-3 text-sm font-semibold text-primary-800 transition-colors hover:bg-primary-200">
          {labelOf(name)}
        </button>
      ))}
    </div>
  );
}
