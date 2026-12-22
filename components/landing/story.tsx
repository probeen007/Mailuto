"use client";

import { useState } from "react";
import { motion, MotionConfig } from "framer-motion";

const INK = "#1b1740";
const PEOPLE = ["Asha", "Bikram", "Mei"];
const STEPS = [
  { title: "Drag your email together", text: "Drop in text, pictures and buttons. Add a name or due date with one tap, and it changes for each person." },
  { title: "Put people in a group", text: "A group shares one email and one rhythm, such as every 30 days. Add people one by one or import a CSV file." },
  { title: "Let the days go by", text: "Everyone has their own send date, so Asha can be due on the 4th and Mei on the 19th. Nothing for you to remember." },
  { title: "Each letter leaves on its day", text: "Mailuto fills in the details, sends the email and sets the next date. Then the wait starts again." },
];

const spring = { type: "spring", stiffness: 90, damping: 17 } as const;
const show = (on: boolean) => ({ opacity: on ? 1 : 0 });

const dropIn = (i: number) => ({
  initial: { y: -90, opacity: 0 }, whileInView: { y: 0, opacity: 1 }, viewport: { once: true }, transition: { ...spring, delay: 0.25 + i * 0.35 },
});

function Chip({ x, y, w, label }: { x: number; y: number; w: number; label: string }) {
  return (
    <>
      <rect x={x} y={y} width={w} height="31" rx="9" fill="#ffedbd" strokeWidth="3" />
      <text x={x + w / 2} y={y + 22} textAnchor="middle" fontSize="17" fill="#6b4000" stroke="none">{label}</text>
    </>
  );
}

/** The same props carried through four scenes: letter, group tray, 30-day dial, delivery. */
function Stage({ step }: { step: number }) {
  const letter = [
    { x: 0, y: 0, scale: 1, opacity: 1 },
    { x: 0, y: -148, scale: 0.42, opacity: 1 },
    { x: 0, y: -8, scale: 0.36, opacity: 1 },
    { x: 0, y: -8, scale: 0.36, opacity: 0 },
  ][step];

  return (
    <svg viewBox="0 0 560 520" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
      className="art stage mx-auto h-full w-full max-w-[600px]" aria-hidden="true">
      <circle cx="280" cy="262" r="232" fill="#e9e5ff" stroke="none" />

      <motion.g initial={false} animate={{ ...show(step >= 2), scale: step >= 2 ? 1 : 0.8 }} transition={spring}>
        <circle cx="280" cy="262" r="176" fill="#fff" />
        {Array.from({ length: 30 }, (_, i) => {
          const a = (i / 30) * Math.PI * 2 - Math.PI / 2;
          const p = (r: number) => `${(280 + Math.cos(a) * r).toFixed(1)} ${(262 + Math.sin(a) * r).toFixed(1)}`;
          return <path key={i} d={`M${p(i % 5 ? 160 : 152)}L${p(168)}`} stroke={i % 5 ? "#b7abff" : INK} />;
        })}
        <motion.path d="M280 126a136 136 0 1 1-.1 0" stroke="#ffc02e" strokeWidth="16" initial={false}
          animate={{ pathLength: step >= 3 ? 1 : step === 2 ? 0.8 : 0.01 }} transition={{ duration: step === 2 ? 2.4 : 0.7, ease: "easeInOut" }} />
      </motion.g>

      <motion.g initial={false} animate={letter} transition={spring}>
        <rect x="146" y="96" width="268" height="332" rx="16" fill="#fff" />
        <motion.g {...dropIn(0)}>
          <rect x="166" y="116" width="228" height="88" rx="10" fill="#ffc02e" />
          <path d="M172 200l58-50 38 32 28-18 60 36z" fill="#f5a800" />
        </motion.g>
        <motion.g {...dropIn(1)}>
          <text x="172" y="246" fontSize="21" fill={INK} stroke="none">Hi</text>
          <Chip x={204} y={225} w={76} label="Name" />
          <path d="M174 274h210M174 306h58" stroke="#d5ceff" strokeWidth="9" />
          <Chip x={248} y={290} w={106} label="Due date" />
        </motion.g>
        <motion.g {...dropIn(2)}>
          <rect x="206" y="350" width="148" height="48" rx="12" fill="#7455fa" />
          <text x="280" y="381" textAnchor="middle" fontSize="19" fill="#fff" stroke="none">Pay now</text>
          <motion.path d="M336 380v38l10-9 8 17 9-4-8-17 14-1z" fill="#fff" initial={false} animate={show(step === 0)} />
        </motion.g>
      </motion.g>

      <motion.g initial={false} animate={{ ...show(step === 1), y: step === 1 ? 0 : 60 }} transition={spring}>
        <path d="M112 262h336l22 168q2 18-16 18H106q-18 0-16-18z" fill="#7455fa" />
        <rect x="178" y="398" width="204" height="34" rx="17" fill="#fff" />
        <text x="280" y="421" textAnchor="middle" fontSize="16" fill={INK} stroke="none">every 30 days</text>
      </motion.g>

      {PEOPLE.map((name, i) => {
        const side = i - 1;
        const pose = [
          { x: 0, y: 200, scale: 1, opacity: 0 },
          { x: side * 106, y: 0, scale: 1, opacity: 1 },
          { x: side * 20, y: 30, scale: 0.6, opacity: 0 },
          { x: side * 180, y: side ? -150 : -210, scale: 1.12, opacity: 1 },
        ][step];
        return (
          <motion.g key={name} initial={false} animate={pose} transition={{ ...spring, delay: step % 2 ? i * 0.13 : 0 }}>
            <rect x="232" y="286" width="96" height="92" rx="12" fill="#fff" />
            <motion.path d="M236 292q44-5 88 0l-37 27q-7 5-14 0z" fill="#b7abff" initial={false} animate={show(step === 3)} />
            <motion.circle cx="280" cy="314" r="14" fill="#ffc02e" initial={false} animate={show(step !== 3)} />
            <text x="280" y="359" textAnchor="middle" fontSize="17" fill={INK} stroke="none">{name}</text>
          </motion.g>
        );
      })}

      <motion.g initial={false} animate={show(step === 3)} transition={{ delay: step === 3 ? 0.4 : 0 }} fill={INK} stroke="none">
        <text x="280" y="292" fontSize="42" textAnchor="middle">Day 30</text>
        <text x="280" y="324" fontSize="16" textAnchor="middle">next: 30 days on</text>
      </motion.g>
    </svg>
  );
}

// How far the page scrolls per step while the panel stays put
const TRAVEL = 38;

export default function Story() {
  const [step, setStep] = useState(0);
  const heading = "Follow one reminder from draft to inbox";
  return (
    <MotionConfig reducedMotion="user">
      <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-16 px-4 pt-12 md:pt-14">
        {/* Phones and tablets: the drawing sticks while the steps pass under it */}
        <div className="lg:hidden">
          <h2 className="max-w-2xl text-4xl font-extrabold tracking-tight md:text-5xl">{heading}</h2>
          <div className="sticky top-16 z-10 -mx-4 mt-2 h-[42vh] bg-paper px-4 py-2"><Stage step={step} /></div>
          <ol>
            {STEPS.map((s, i) => (
              <motion.li key={s.title} onViewportEnter={() => setStep(i)} viewport={{ margin: "-55% 0px -40% 0px" }} className="flex min-h-[38vh] flex-col justify-center">
                <h3 className={`text-2xl font-bold transition-colors duration-300 ${step === i ? "text-primary-700" : "text-ink"}`}>{s.title}</h3>
                <p className="mt-2 max-w-[52ch] text-lg leading-relaxed text-ink-soft">{s.text}</p>
              </motion.li>
            ))}
          </ol>
        </div>

        {/* Desktop: one panel with every step in view. Scrolling, or a click, plays them */}
        <div className="relative hidden lg:block" style={{ height: `calc(min(100dvh - 6rem, 700px) + ${TRAVEL * STEPS.length}vh)` }}>
          {STEPS.map((s, i) => (
            <motion.div key={s.title} id={`step-${i}`} aria-hidden="true" onViewportEnter={() => setStep(i)} viewport={{ margin: "-50% 0px -50% 0px" }} className="pointer-events-none absolute inset-x-0"
              style={{ top: i ? `calc(50vh + ${(i - 0.5) * TRAVEL}vh)` : 0, height: i === 0 ? `calc(50vh + ${TRAVEL / 2}vh)` : i === STEPS.length - 1 ? undefined : `${TRAVEL}vh`, bottom: i === STEPS.length - 1 ? 0 : undefined }} />
          ))}
          <div className="sticky top-20 grid h-[min(calc(100dvh-6rem),700px)] grid-cols-2 items-center gap-10 overflow-hidden rounded-[20px] bg-white p-10 ring-1 ring-line">
            <div>
              <h2 className="text-4xl font-extrabold tracking-tight xl:text-5xl">{heading}</h2>
              <ol className="mt-6 space-y-1.5">
                {STEPS.map((s, i) => (
                  <li key={s.title}>
                    <button type="button" aria-current={step === i ? "step" : undefined} onClick={() => document.getElementById(`step-${i}`)?.scrollIntoView({ block: "center" })}
                      className="w-full rounded-xl px-4 py-2.5 text-left transition-colors duration-300 hover:bg-primary-50 aria-[current]:bg-primary-100">
                      <span className={`block font-display text-xl font-bold transition-colors duration-300 ${step === i ? "text-primary-700" : ""}`}>{s.title}</span>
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
