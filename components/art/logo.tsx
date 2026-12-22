/** Vector version of the logo in public/logo.png: a speech bubble holding an envelope. */
export default function Logo({ className = "text-2xl" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2 font-display font-extrabold tracking-tight text-ink ${className}`}>
      <svg viewBox="0 0 64 60" className="h-[1.35em] w-auto" aria-hidden="true">
        <path d="M18 3h26q17 0 17 17v12q0 17-17 17H25L14 58l1-9Q3 46 3 32V20Q3 3 18 3z" fill="#5b36ee" />
        <rect x="14" y="14" width="36" height="25" rx="5" fill="#fff" />
        <path d="M16 18l16 12 16-12" fill="none" stroke="#5b36ee" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Mailuto
    </span>
  );
}
