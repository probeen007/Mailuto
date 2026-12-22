"use client";

import { useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { dayAt, INK, Month, PEOPLE, SOFT, TINT, VIOLET } from "@/components/art/scene";

const STEPS = [
  { title: "Write the email", text: "Drag in text, pictures and buttons. Add a name or due date with one tap, and Mailuto fills it in for each person." },
  { title: "Add people to a group", text: "The group sets which email they get and how often. Add people one at a time or import a CSV file." },
  { title: "Set each person's date", text: "Emma can be due on the 4th and Sofia on the 22nd. Both get the same email." },
  { title: "Mailuto sends it", text: "The email goes out on the date, and Mailuto sets the next one. The history keeps a copy." },
];

const ease = { duration: 0.5, ease: [0.16, 1, 0.3, 1] } as const;
const show = (on: boolean) => ({ opacity: on ? 1 : 0 });
const dropIn = (i: number) => ({
  initial: { y: -24, opacity: 0 }, whileInView: { y: 0, opacity: 1 }, viewport: { once: true }, transition: { ...ease, delay: 0.2 + i * 0.25 },
});

function Token({ x, y, w, label }: { x: number; y: number; w: number; label: string }) {
  return (
    <>
      <rect x={x} y={y} width={w} height="28" rx="6" fill={TINT} />
      <text x={x + w / 2} y={y + 19} textAnchor="middle" fontSize="15" fill="#3e23a7">{label}</text>
    </>
  );
}

/** The email, the group, the calendar, then the sent list. People stay on screen from the second step on. */
function Stage({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 560 520" fill="none" className="art mx-auto h-full w-full max-w-[600px]" aria-hidden="true">
      <motion.g initial={false} animate={{ opacity: step < 2 ? 1 : 0, scale: step ? 0.62 : 1, y: step ? -122 : 0 }} transition={ease}>
        <rect x="130" y="60" width="300" height="396" rx="12" className="sheet" />
        <motion.g {...dropIn(0)}>
          <rect x="154" y="84" width="252" height="108" rx="8" fill={TINT} />
          <path d="M166 180l62-54 40 32 32-20 74 42" stroke="#937eff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </motion.g>
        <motion.g {...dropIn(1)} fill={INK} fontSize="18">
          <text x="154" y="238">Hi</text>
          <Token x={178} y={219} w={64} label="Name" />
          <text x="154" y="278">Your payment is due</text>
          <text x="154" y="312">on</text>
          <Token x={182} y={293} w={86} label="Due date" />
        </motion.g>
        <motion.g {...dropIn(2)}>
          <rect x="154" y="350" width="130" height="46" rx="8" fill={VIOLET} />
          <text x="219" y="379" textAnchor="middle" fontSize="17" fill="#fff">Pay now</text>
          <motion.path d="M262 380v30l8-7 6 14 8-4-6-13h11z" fill={INK} stroke="#fff" strokeWidth="1.5" initial={false} animate={show(step === 0)} />
        </motion.g>
      </motion.g>

      <motion.g initial={false} animate={show(step >= 2)} transition={ease}>
        <g transform="translate(102 24)">
          <Month>
            {PEOPLE.map(({ day }, i) => {
              const { x, y } = dayAt(day);
              return (
                <g key={day}>
                  <rect x={x - 17} y={y - 15} width="34" height="30" rx="8" fill={TINT} />
                  <text x={x} y={y + 5} fontSize="14" textAnchor="middle" fill={INK}>{day}</text>
                  <motion.g initial={false} animate={show(step === 3)} transition={{ ...ease, delay: step === 3 ? i * 0.35 : 0 }}>
                    <rect x={x - 17} y={y - 15} width="34" height="30" rx="8" fill={VIOLET} />
                    <text x={x} y={y + 5} fontSize="14" textAnchor="middle" fill="#fff">{day}</text>
                  </motion.g>
                </g>
              );
            })}
          </Month>
        </g>
      </motion.g>

      {PEOPLE.map((p, i) => (
        <motion.g key={p.name} initial={false} animate={{ ...show(step > 0), y: step ? 0 : 24 }} transition={{ ...ease, delay: step === 1 ? i * 0.1 : 0 }}>
          <g transform={`translate(102 ${310 + i * 68})`}>
            <rect width="356" height="58" rx="10" className="sheet" />
            <text x="20" y="25" fontSize="16" fill={INK} style={{ fontWeight: 600 }}>{p.name}</text>
            <text x="20" y="45" fontSize="13" fill={SOFT}>{p.service}</text>
            <motion.text x="336" y="35" fontSize="14" textAnchor="end" fill={SOFT} initial={false} animate={show(step === 1)}>Every 30 days</motion.text>
            <motion.text x="336" y="35" fontSize="14" textAnchor="end" fill={INK} initial={false} animate={show(step === 2)}>Due {p.day} January</motion.text>
            <motion.g initial={false} animate={show(step === 3)} transition={{ ...ease, delay: step === 3 ? i * 0.35 : 0 }} fontSize="14">
              <text x="336" y="25" textAnchor="end" fill="#15803d">Sent {p.day} January</text>
              <text x="336" y="45" textAnchor="end" fontSize="13" fill={SOFT}>Next: {p.next}</text>
            </motion.g>
          </g>
        </motion.g>
      ))}
    </svg>
  );
}

// How far the page scrolls per step while the panel stays put
const TRAVEL = 38;

export default function Story() {
  const [step, setStep] = useState(0);
  const heading = "How automatic email reminders work";
  return (
    <MotionConfig reducedMotion="user">
      <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-16 px-4 py-12 md:py-14">
        {/* Phones and tablets: the drawing sticks while the steps pass under it */}
        <div className="lg:hidden">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">{heading}</h2>
          <div className="sticky top-16 z-10 -mx-4 mt-2 h-[42vh] bg-white px-4 py-2"><Stage step={step} /></div>
          <ol>
            {STEPS.map((s, i) => (
              <motion.li key={s.title} onViewportEnter={() => setStep(i)} viewport={{ margin: "-55% 0px -40% 0px" }} className="flex min-h-[38vh] flex-col justify-center">
                <h3 className={`text-2xl font-semibold transition-colors duration-300 ${step === i ? "text-primary-700" : "text-ink"}`}>{s.title}</h3>
                <p className="mt-2 max-w-[52ch] text-lg leading-relaxed text-ink-soft">{s.text}</p>
              </motion.li>
            ))}
          </ol>
        </div>

        {/* Desktop: one panel with every step in view. Scrolling, or a click, plays them */}
        <div className="relative hidden lg:block" style={{ height: `calc(min(100dvh - 6rem, 600px) + ${TRAVEL * STEPS.length}vh)` }}>
          {STEPS.map((s, i) => (
            <motion.div key={s.title} id={`step-${i}`} aria-hidden="true" onViewportEnter={() => setStep(i)} viewport={{ margin: "-50% 0px -50% 0px" }} className="pointer-events-none absolute inset-x-0"
              style={{ top: i ? `calc(50vh + ${(i - 0.5) * TRAVEL}vh)` : 0, height: i === 0 ? `calc(50vh + ${TRAVEL / 2}vh)` : i === STEPS.length - 1 ? undefined : `${TRAVEL}vh`, bottom: i === STEPS.length - 1 ? 0 : undefined }} />
          ))}
          <div className="sticky top-20 grid h-[min(calc(100dvh-6rem),600px)] grid-cols-2 items-center gap-10 overflow-hidden rounded-xl bg-primary-50 px-10 py-6 ring-1 ring-line">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight xl:text-4xl">{heading}</h2>
              <ol className="mt-6 space-y-1.5">
                {STEPS.map((s, i) => (
                  <li key={s.title}>
                    <button type="button" aria-current={step === i ? "step" : undefined} onClick={() => document.getElementById(`step-${i}`)?.scrollIntoView({ block: "center" })}
                      className="w-full rounded-lg px-4 py-2.5 text-left transition-colors duration-300 hover:bg-primary-100 aria-[current]:bg-primary-200">
                      <span className={`block text-xl font-semibold transition-colors duration-300 ${step === i ? "text-primary-700" : ""}`}>{s.title}</span>
                      <span className="mt-0.5 block leading-snug text-ink-soft">{s.text}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <Stage step={step} />
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
