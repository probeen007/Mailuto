const svg = { fill: "none", stroke: "#1b1740", strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
type Props = { className?: string };

/** Blocks dropping into place to build an email. */
export function BlocksArt({ className = "" }: Props) {
  const at = (s: number) => ({ animationDelay: `${s}s` });
  return (
    <svg viewBox="0 0 320 200" {...svg} className={`art ${className}`}>
      <rect x="70" y="10" width="180" height="180" rx="14" fill="#fff" />
      <g className="k-drop" style={at(0.45)}><rect x="88" y="26" width="144" height="58" rx="8" fill="#ffc02e" /><path d="M96 80l34-30 24 20 18-12 40 22z" fill="#f5a800" /></g>
      <g className="k-drop" style={at(0.3)}><path d="M92 104h136M92 122h92" stroke="#b7abff" strokeWidth="8" /></g>
      <g className="k-drop" style={at(0.15)}><rect x="112" y="142" width="96" height="32" rx="10" fill="#7455fa" /><path d="M136 158h48" stroke="#fff" strokeWidth="6" /></g>
    </svg>
  );
}

/** Lines being typed. */
export function TextArt({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 320 200" {...svg} className={`art ${className}`}>
      <rect x="50" y="24" width="220" height="152" rx="14" fill="#fff" />
      <g strokeWidth="9" stroke="#b7abff">
        <path d="M74 62h96" className="k-type" />
        <path d="M74 92h170" className="k-type" style={{ animationDelay: ".25s" }} />
        <path d="M74 122h124" className="k-type" style={{ animationDelay: ".5s" }} />
      </g>
      <path d="M74 142v20" className="a-caret" stroke="#5b36ee" />
    </svg>
  );
}

/** Code turning into a finished email and back. */
export function HtmlArt({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 320 200" {...svg} className={`art ${className}`}>
      <rect x="50" y="24" width="220" height="152" rx="14" fill="#fff" />
      <path className="k-swap" stroke="#5b36ee" strokeWidth="10" d="M126 66l-34 34 34 34M194 66l34 34-34 34M174 58l-28 84" />
      <g className="k-swap-b">
        <path d="M52 72V38q0-12 12-12h192q12 0 12 12v34z" fill="#ffb3c7" />
        <path d="M84 96h152M84 116h100" stroke="#b7abff" strokeWidth="8" />
        <rect x="84" y="134" width="74" height="26" rx="8" fill="#ffc02e" />
      </g>
    </svg>
  );
}

/** Spreadsheet rows sliding into a group tray. */
export function CsvArt({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 460 200" {...svg} className={`art ${className}`}>
      <rect x="24" y="24" width="160" height="152" rx="12" fill="#fff" />
      <path d="M26 58h156M76 26v148" stroke="#b7abff" />
      {["#ffc02e", "#ffb3c7", "#d5ceff"].map((fill, i) => (
        <g key={fill} className="k-row" style={{ animationDelay: `${i * 0.22}s` }}>
          <rect x="36" y={68 + i * 34} width="136" height="26" rx="8" fill={fill} />
          <path d={`M52 ${81 + i * 34}h32M100 ${81 + i * 34}h52`} />
        </g>
      ))}
      <path d="M278 52h164l-12 112q-2 14-16 14H306q-14 0-16-14z" fill="#7455fa" />
      <path d="M330 116h60" stroke="#fff" strokeWidth="8" />
    </svg>
  );
}
