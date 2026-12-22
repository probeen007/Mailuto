const INK = "#1b1740";
export type Pose = "wave" | "run" | "sleep" | "oops";

/** Uto, the envelope who delivers things. Decorative unless given a title. */
export default function Uto({ pose = "wave", className, title }: { pose?: Pose; className?: string; title?: string }) {
  const run = pose === "run";
  return (
    <svg viewBox="0 0 200 180" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
      className={`art ${className ?? ""}`} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {run && [58, 84, 110].map((y, i) => (
        <path key={y} d={`M8 ${y}h${22 - i * 5}`} className="a-dash" style={{ animationDelay: `${i * -0.25}s` }} />
      ))}
      {!run && <ellipse cx="100" cy="166" rx="52" ry="5" fill={INK} fillOpacity=".12" stroke="none" />}

      <g className={run ? "a-run" : "a-bob"}>
        {/* legs */}
        <g className={run ? "a-leg" : undefined}><path d="M80 122v30h11" /></g>
        <g className={run ? "a-leg" : undefined} style={{ animationDelay: "-.21s" }}><path d="M118 122v30h11" /></g>
        {/* arms */}
        {pose === "wave" ? <path className="a-wave" d="M158 90q16-8 20-32" /> : <path d={run ? "M158 88q16 2 20-12" : "M158 92q14 6 12 24"} />}
        <path d={pose === "oops" ? "M42 90q-16-8-18-30" : run ? "M42 92q-14 10-24 2" : "M42 92q-14 8-12 24"} />
        {/* body */}
        <rect x="38" y="42" width="124" height="84" rx="16" fill="#fff" />
        <path d="M43 47q57-8 114 0l-49 37q-8 6-16 0z" fill="#b7abff" />
        {/* cap */}
        <path d="M70 41q4-24 32-24t30 24z" fill="#ffc02e" />
        <path d="M126 41q18-2 22 5-14 3-24 0" fill="#f5a800" />
        <circle cx="101" cy="30" r="4" fill="#fff" strokeWidth="3" />
        {/* face */}
        {pose === "sleep" ? (
          <path d="M74 104q6 5 12 0M114 104q6 5 12 0" />
        ) : (
          <g fill={INK} stroke="none" className="a-blink"><circle cx="80" cy="103" r="5" /><circle cx="120" cy="103" r="5" /></g>
        )}
        <path d={pose === "oops" ? "M93 116q7-7 14 0" : pose === "sleep" ? "M96 113h8" : "M91 109q9 10 18 0"} />
        <g fill="#ffb3c7" stroke="none"><circle cx="66" cy="112" r="5" /><circle cx="134" cy="112" r="5" /></g>
      </g>
      {pose === "sleep" && [0, 1].map((i) => (
        <path key={i} d="M150 34h12l-12 14h12" strokeWidth="3.5" className="a-snore" style={{ animationDelay: `${i * -1.4}s` }} />
      ))}
    </svg>
  );
}
