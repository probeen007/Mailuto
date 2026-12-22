import Uto from "@/components/art/uto";

/** Loading state. `full` covers the screen, otherwise it fills its container. */
export default function MailLoader({ label = "Loading", full }: { label?: string; full?: boolean }) {
  return (
    <div role="status" className={`flex flex-col items-center justify-center gap-2 ${full ? "fixed inset-0 z-[70] bg-paper" : "py-16"}`}>
      <Uto pose="run" className={full ? "w-48" : "w-32"} />
      <svg viewBox="0 0 240 12" className="art w-60" aria-hidden="true">
        <path d="M4 6h232" stroke="#b7abff" strokeWidth="6" strokeLinecap="round" strokeDasharray="8 16" className="a-belt" />
      </svg>
      <p className="mt-2 font-semibold text-ink-soft">{label}</p>
    </div>
  );
}
