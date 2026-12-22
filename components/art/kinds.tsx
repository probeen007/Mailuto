import { LINE, TINT, VIOLET } from "./scene";

const svg = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
type Props = { className?: string };
const GREY = "#cfcfd9";

/** An email with its button being placed. */
export function BlocksArt({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 320 200" {...svg} className={`art ${className}`}>
      <rect x="70" y="10" width="180" height="180" rx="10" className="sheet" />
      <rect x="86" y="26" width="148" height="56" rx="6" fill={TINT} />
      <path d="M92 78l34-30 22 18 18-12 32 24" stroke="#937eff" strokeWidth="3" />
      <path d="M88 102h140M88 118h92" stroke={GREY} strokeWidth="6" />
      <rect x="86" y="136" width="148" height="38" rx="6" stroke={VIOLET} strokeWidth="1.5" strokeDasharray="4 5" />
      <rect x="112" y="142" width="96" height="30" rx="6" fill={VIOLET} transform="rotate(-4 160 157)" />
      <path d="M190 156v24l6-6 5 11 6-3-5-10h8z" fill="#1a1a24" stroke="#fff" strokeWidth="1.5" />
    </svg>
  );
}

/** A plain note. */
export function TextArt({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 320 200" {...svg} className={`art ${className}`}>
      <rect x="50" y="24" width="220" height="152" rx="10" className="sheet" />
      <path d="M74 60h60M74 88h168M74 108h140M74 136h78" stroke={GREY} strokeWidth="6" />
      <path d="M164 126v20" stroke={VIOLET} strokeWidth="2.5" />
    </svg>
  );
}

/** Code beside the email it makes. */
export function HtmlArt({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 320 200" {...svg} className={`art ${className}`}>
      <rect x="20" y="24" width="150" height="130" rx="10" className="sheet" />
      <path d="M56 70L38 89l18 19M106 70l18 19-18 19M88 62l-14 54" stroke={VIOLET} strokeWidth="4" />
      <rect x="140" y="52" width="160" height="130" rx="10" className="sheet" />
      <path d="M140 84V62q0-10 10-10h140q10 0 10 10v22z" fill={TINT} />
      <path d="M160 106h120M160 122h84" stroke={GREY} strokeWidth="6" />
      <rect x="160" y="140" width="62" height="24" rx="6" fill={VIOLET} />
    </svg>
  );
}

/** Spreadsheet rows becoming people in a group. */
export function CsvArt({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 460 200" {...svg} className={`art ${className}`}>
      <rect x="16" y="24" width="190" height="152" rx="10" className="sheet" />
      <path d="M16 62h190M16 100h190M16 138h190M76 24v152M142 24v152" stroke={LINE} strokeWidth="1.5" />
      {[43, 81, 119, 157].map((y, i) => <path key={y} d={`M30 ${y}h32M90 ${y}h38M156 ${y}h${i ? 26 : 34}`} stroke={i ? GREY : "#937eff"} strokeWidth="5" />)}
      <path d="M222 100h22M236 92l8 8-8 8" stroke={VIOLET} strokeWidth="3" />
      <rect x="260" y="24" width="184" height="152" rx="10" className="sheet" />
      {[52, 100, 148].map((y) => (
        <g key={y}>
          <circle cx="286" cy={y} r="13" fill={TINT} />
          <path d={`M310 ${y - 6}h58M310 ${y + 8}h92`} stroke={GREY} strokeWidth="5" />
        </g>
      ))}
    </svg>
  );
}
