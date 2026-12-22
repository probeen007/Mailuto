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
  return <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800 ring-1 ring-red-200">{message}</p>;
}

/** Placeholders the user can click to drop into their text. */
export function VariableChips({ names, onPick }: { names: string[]; onPick: (token: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {names.map((name) => (
        <button key={name} type="button" onClick={() => onPick(`{{${name}}}`)} aria-label={`Insert ${name}`}
          className="token min-h-[36px] px-2.5 text-sm transition-colors hover:bg-accent-200">
          {`{{${name}}}`}
        </button>
      ))}
    </div>
  );
}
