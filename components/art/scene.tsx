export const INK = "#1a1a24", SOFT = "#575766", LINE = "#e2e2e9", VIOLET = "#5b36ee", TINT = "#e9e5ff";

/** Example people. `next` is 30 days after `day` in January. */
export const PEOPLE = [
  { name: "Emma", email: "emma@example.com", service: "Web hosting", day: 4, next: "3 Feb" },
  { name: "Lucas", email: "lucas@example.com", service: "Gym pass", day: 14, next: "13 Feb" },
  { name: "Sofia", email: "sofia@example.com", service: "Studio rent", day: 22, next: "21 Feb" },
];

/** Centre of a day in <Month>. January 2027 starts on a Friday; weeks start on Monday. */
export const dayAt = (day: number) => ({ x: 46 + ((day + 3) % 7) * 44, y: 84 + Math.floor((day + 3) / 7) * 36 });

/** A 356 by 262 calendar card. Children are drawn under the day numbers. */
export function Month({ children }: { children?: React.ReactNode }) {
  return (
    <g>
      <rect width="356" height="262" rx="12" className="sheet" />
      <text x="28" y="36" fontSize="17" fill={INK} style={{ fontWeight: 600 }}>January</text>
      {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <text key={i} x={46 + i * 44} y="60" fontSize="12" textAnchor="middle" fill={SOFT}>{d}</text>)}
      {children}
      {Array.from({ length: 31 }, (_, i) => {
        const { x, y } = dayAt(i + 1);
        return PEOPLE.some((p) => p.day === i + 1) ? null : <text key={i} x={x} y={y + 5} fontSize="14" textAnchor="middle" fill={SOFT}>{i + 1}</text>;
      })}
    </g>
  );
}

const turn = (i: number) => `turn turn-${i + 1}`;

/** One email, three people, three dates. Each person takes a turn. */
export default function Scene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 620 500" fill="none" className={`art ${className}`} role="img"
      aria-label="A calendar with three send dates. On each date the same email is sent to a different person with their own name, service and due date.">
      <g transform="translate(8 8)">
        <Month>
          {PEOPLE.map(({ day }, i) => {
            const { x, y } = dayAt(day);
            return (
              <g key={day}>
                <rect x={x - 17} y={y - 15} width="34" height="30" rx="8" fill={TINT} />
                <text x={x} y={y + 5} fontSize="14" textAnchor="middle" fill={INK}>{day}</text>
                <g className={turn(i)}>
                  <rect x={x - 17} y={y - 15} width="34" height="30" rx="8" fill={VIOLET} />
                  <text x={x} y={y + 5} fontSize="14" textAnchor="middle" fill="#fff">{day}</text>
                </g>
              </g>
            );
          })}
        </Month>
      </g>

      <g transform="translate(8 290)">
        <rect width="222" height="196" rx="12" className="sheet" />
        {PEOPLE.map((p, i) => (
          <g key={p.name} transform={`translate(8 ${8 + i * 60})`}>
            <rect width="206" height="60" rx="8" fill={TINT} className={turn(i)} />
            <text x="16" y="26" fontSize="16" fill={INK} style={{ fontWeight: 600 }}>{p.name}</text>
            <text x="16" y="46" fontSize="13" fill={SOFT}>{p.service}</text>
            <text x="190" y="36" fontSize="13" textAnchor="end" fill={SOFT}>{p.day} Jan</text>
          </g>
        ))}
      </g>

      <g transform="translate(252 226)">
        <rect width="360" height="260" rx="12" className="sheet" />
        <path d="M0 52h360" stroke={LINE} strokeWidth="1.5" />
        <text x="24" y="32" fontSize="14" fill={SOFT}>To</text>
        <rect x="24" y="190" width="104" height="40" rx="8" fill={VIOLET} />
        <text x="76" y="215" fontSize="15" textAnchor="middle" fill="#fff" style={{ fontWeight: 600 }}>Pay now</text>
        {PEOPLE.map((p, i) => (
          <g key={p.name} className={turn(i)} fill={INK} fontSize="16">
            <text x="52" y="32" fontSize="14">{p.email}</text>
            <text x="24" y="90" fontSize="20" style={{ fontWeight: 600 }}>{p.service} reminder</text>
            <text x="24" y="124">Hi {p.name},</text>
            <text x="24" y="152">Your {p.service.toLowerCase()} is due on {p.day} January.</text>
            <text x="336" y="215" fontSize="14" textAnchor="end" fill="#15803d">Sent {p.day} January</text>
          </g>
        ))}
      </g>
    </svg>
  );
}
