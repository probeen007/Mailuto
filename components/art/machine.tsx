const INK = "#1b1740";
const NAMES = ["Asha", "Bikram", "Mei"];
const GEAR = Array.from({ length: 8 }, (_, i) => i * 45);

function Gear({ x, y, r, fill, className }: { x: number; y: number; r: number; fill: string; className: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={className}>
        {GEAR.map((a) => <rect key={a} x={-r * 0.2} y={-r * 1.28} width={r * 0.4} height={r * 0.5} rx="3" fill={fill} style={{ transformBox: "view-box", transformOrigin: "0 0", transform: `rotate(${a}deg)` }} />)}
        <circle r={r} fill={fill} />
        <circle r={r * 0.36} fill="#fff" />
      </g>
    </g>
  );
}

/** The product in one loop: blank letters go in, names drop in, addressed envelopes fly out. */
export default function Machine({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 720 560" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className={`art ${className ?? ""}`}
      role="img" aria-label="A mail machine. Letters marked with a name placeholder ride in on a belt, names drop in from above, and addressed envelopes fly out.">
      <circle cx="372" cy="270" r="236" fill="#e9e5ff" stroke="none" />
      <path d="M560 400q70-60 92-230" strokeDasharray="2 14" stroke="#937eff" />

      {/* belt */}
      {[70, 250, 470, 650].map((x) => <path key={x} d={`M${x} 470v52M${x - 18} 522h36`} />)}
      <rect x="18" y="438" width="684" height="34" rx="17" fill="#fff" />
      <path d="M40 455h640" stroke="#b7abff" strokeWidth="8" strokeDasharray="8 16" className="a-belt" style={{ animationDirection: "reverse" }} />

      {/* letters in */}
      {NAMES.map((n, i) => (
        <g key={n} className={`m-in m-${i + 1}`}>
          <rect x="40" y="322" width="96" height="116" rx="8" fill="#fff" />
          <rect x="50" y="338" width="76" height="22" rx="6" fill="#ffedbd" stroke="none" />
          <text x="88" y="353.5" textAnchor="middle" fontSize="12.5" fill="#6b4000" stroke="none">{"{{name}}"}</text>
          <path d="M54 380h68M54 396h68M54 412h40" stroke="#b7abff" strokeWidth="5" />
        </g>
      ))}

      {/* envelopes out */}
      {NAMES.map((n, i) => (
        <g key={n} className={`m-out m-${i + 1}`}>
          <rect x="366" y="362" width="116" height="76" rx="10" fill="#fff" />
          <path d="M370 368q54-5 108 0l-46 33q-8 5-16 0z" fill="#d5ceff" />
          <text x="424" y="426" textAnchor="middle" fontSize="16" fill={INK} stroke="none">{n}</text>
        </g>
      ))}

      {/* names falling into the hopper */}
      {NAMES.map((n, i) => (
        <g key={n} className={`m-name m-${i + 1}`}>
          <rect x="314" y="76" width="92" height="34" rx="17" fill="#ffc02e" />
          <text x="360" y="98.5" textAnchor="middle" fontSize="16" fill={INK} stroke="none">{n}</text>
        </g>
      ))}

      {/* machine body, drawn last so letters pass behind it */}
      <path d="M292 132h136l-28 52h-80z" fill="#d5ceff" />
      <rect x="224" y="182" width="272" height="262" rx="30" fill="#7455fa" />
      <path d="M224 330h16q14 0 14 14v94h-30zM496 330h-16q-14 0-14 14v94h30z" fill={INK} />
      <rect x="252" y="210" width="112" height="98" rx="14" fill="#fff" />
      <path d="M252 236h112v-12q0-14-14-14h-84q-14 0-14 14z" fill="#ffc02e" />
      <path d="M282 202v16M334 202v16" />
      <clipPath id="day"><rect x="256" y="240" width="104" height="62" /></clipPath>
      <g clipPath="url(#day)">
        <g className="m-day" fill={INK} stroke="none" fontSize="42" textAnchor="middle">
          {[28, 29, 30, 28].map((d, i) => <text key={i} x="308" y={286 + i * 60}>{d}</text>)}
        </g>
      </g>
      <Gear x={420} y={250} r={28} fill="#ffc02e" className="a-spin" />
      <Gear x={456} y={296} r={16} fill="#ffb3c7" className="a-spin-back" />
      <rect x="284" y="336" width="152" height="74" rx="14" fill="#4b28ce" />
      <path d="M304 360h112M304 384h70" stroke="#b7abff" strokeWidth="6" />
      <circle cx="406" cy="384" r="8" fill="#ffc02e" />
    </svg>
  );
}
