/** Loading state. `full` covers the screen, otherwise it fills its container. */
export default function MailLoader({ label = "Loading", full }: { label?: string; full?: boolean }) {
  return (
    <div role="status" className={`flex flex-col items-center justify-center gap-4 ${full ? "fixed inset-0 z-[70] bg-paper" : "py-16"}`}>
      <svg viewBox="0 0 64 60" className={full ? "w-14" : "w-10"} aria-hidden="true">
        <path d="M18 3h26q17 0 17 17v12q0 17-17 17H25L14 58l1-9Q3 46 3 32V20Q3 3 18 3z" fill="#5b36ee" />
        <rect x="14" y="14" width="36" height="25" rx="5" fill="#fff" />
        <path d="M16 18l16 12 16-12" fill="none" stroke="#5b36ee" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="h-1 w-32 overflow-hidden rounded-full bg-primary-200"><span className="load-bar block h-full w-1/3 rounded-full bg-primary-600" /></span>
      <p className="text-sm font-medium text-ink-soft">{label}</p>
    </div>
  );
}
