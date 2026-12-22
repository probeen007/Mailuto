"use client";

import { useEffect, useState } from "react";
import { addDays, format } from "date-fns";
import { motion, MotionConfig } from "framer-motion";
import { Field } from "@/components/ui/field";
import { INTERVALS } from "@/lib/intervals";
import { longDate, parseDay, upcoming } from "@/lib/schedule";

/** Highlights a value in the email each time it changes. */
function Printed({ children }: { children: string }) {
  return (
    <motion.span key={children} initial={{ backgroundColor: "#b7abff" }} animate={{ backgroundColor: "#e9e5ff" }}
      transition={{ duration: 0.5 }} className="inline-block max-w-full break-words rounded-md px-1.5 font-semibold text-ink">
      {children}
    </motion.span>
  );
}

export default function TryIt() {
  const [name, setName] = useState("Emma");
  const [service, setService] = useState("web hosting");
  const [first, setFirst] = useState("");
  const [repeat, setRepeat] = useState(INTERVALS[1]);

  // Set after mount: the page is prerendered, so "today" has to come from the visitor's clock
  useEffect(() => setFirst(format(addDays(new Date(), 3), "yyyy-MM-dd")), []);

  const start = parseDay(first);
  const dates = start ? upcoming(start, repeat, 4) : [];

  return (
    <MotionConfig reducedMotion="user">
      <section id="try-it" className="days bg-primary-100"><div className="mx-auto max-w-7xl px-4 py-14 md:py-20">
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Try a payment reminder email</h2>
        <p className="mt-3 max-w-[55ch] text-lg text-ink-soft">Change the details and the email updates as you type. Nothing is sent.</p>

        <div className="mt-7 grid gap-4 lg:grid-cols-[2fr_3fr]">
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

          <div className="flex flex-col justify-center gap-8 rounded-xl bg-primary-800 p-5 sm:p-8">
            <div className="mx-auto w-full max-w-lg rounded-xl bg-white ring-1 ring-line p-6 text-lg leading-loose sm:p-8">
              <p>Hi <Printed>{name.trim() || "there"}</Printed>,</p>
              <p>
                Your <Printed>{service.trim() || "service"}</Printed> is due on{" "}
                <Printed>{dates[0] ? longDate(dates[0]) : "the day you pick"}</Printed>.
              </p>
              <p>Thank you!</p>
            </div>

            <div>
              <p className="mb-3 font-semibold text-white">Send dates</p>
              <ol className="grid min-h-[68px] grid-cols-2 gap-3 sm:grid-cols-4">
                {dates.map((d, i) => (
                  <motion.li key={d.toISOString()} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    transition={{ duration: 0.3, delay: i * 0.05 }} className="rounded-lg bg-white p-3 text-center">
                    <span className="block font-semibold leading-tight">{d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}</span>
                    <span className="text-sm text-ink-soft">{d.getUTCFullYear()}</span>
                  </motion.li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div></section>
    </MotionConfig>
  );
}
