"use client";

import { useEffect, useState } from "react";
import { addDays, format } from "date-fns";
import { motion, MotionConfig } from "framer-motion";
import { Field } from "@/components/ui/field";
import { INTERVALS } from "@/lib/intervals";
import { longDate, parseDay, upcoming } from "@/lib/schedule";

/** Re-inks a value on the letter each time it changes. */
function Printed({ children }: { children: string }) {
  return (
    <motion.span key={children} initial={{ backgroundColor: "#ffc02e", y: -6 }} animate={{ backgroundColor: "#ffedbd", y: 0 }}
      transition={{ duration: 0.5 }} className="inline-block max-w-full break-words rounded-md px-1.5 font-semibold text-ink">
      {children}
    </motion.span>
  );
}

export default function TryIt() {
  const [name, setName] = useState("Asha");
  const [service, setService] = useState("web hosting");
  const [first, setFirst] = useState("");
  const [repeat, setRepeat] = useState(INTERVALS[1]);

  // Set after mount: the page is prerendered, so "today" has to come from the visitor's clock
  useEffect(() => setFirst(format(addDays(new Date(), 3), "yyyy-MM-dd")), []);

  const start = parseDay(first);
  const dates = start ? upcoming(start, repeat, 4) : [];

  return (
    <MotionConfig reducedMotion="user">
      <section id="try-it" className="mx-auto max-w-7xl px-4 py-20 md:py-28">
        <h2 className="text-4xl font-extrabold tracking-tight md:text-5xl">Try it on yourself</h2>
        <p className="mt-3 max-w-[55ch] text-lg text-ink-soft">Change the details and watch the letter reprint. Nothing is sent.</p>

        <div className="mt-10 grid gap-6 lg:grid-cols-[2fr_3fr]">
          <div className="card space-y-5">
            <Field label="Name"><input className="input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="What is it for?"><input className="input" value={service} maxLength={40} onChange={(e) => setService(e.target.value)} /></Field>
            <Field label="First email on"><input type="date" className="input" value={first} onChange={(e) => setFirst(e.target.value)} /></Field>
            <fieldset>
              <legend className="label">Repeat</legend>
              <div className="flex flex-wrap gap-2">
                {INTERVALS.map((o) => (
                  <button key={o.label} type="button" aria-pressed={repeat === o} onClick={() => setRepeat(o)} className="choice">{o.label}</button>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="flex flex-col justify-between gap-8 rounded-[20px] bg-primary-100 p-5 sm:p-8">
            <div className="mx-auto w-full max-w-lg -rotate-1 rounded-xl border-[3px] border-ink bg-white p-6 text-lg leading-loose sm:p-8">
              <p>Hi <Printed>{name.trim() || "there"}</Printed>,</p>
              <p>
                Your <Printed>{service.trim() || "service"}</Printed> is due on{" "}
                <Printed>{dates[0] ? longDate(dates[0]) : "the day you pick"}</Printed>.
              </p>
              <p>Thank you!</p>
            </div>

            <div>
              <p className="mb-3 font-semibold">Then it goes out on these days</p>
              <ol className="grid min-h-[100px] grid-cols-2 gap-3 sm:grid-cols-4">
                {dates.map((d, i) => (
                  <motion.li key={d.toISOString()} initial={{ y: 16, scale: 0.94 }} animate={{ y: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 220, damping: 16, delay: i * 0.07 }} className="rounded-xl bg-white p-3 text-center">
                    <svg viewBox="0 0 48 34" className="mx-auto mb-1.5 w-10" fill="#fff" stroke="#1b1740" strokeWidth="3" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="3" width="42" height="28" rx="5" /><path d="M5 6l19 14L43 6" fill="#ffc02e" />
                    </svg>
                    <span className="block font-display font-bold leading-tight">{d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}</span>
                    <span className="text-sm text-ink-soft">{d.getUTCFullYear()}</span>
                  </motion.li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
