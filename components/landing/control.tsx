"use client";

import { useEffect, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Wallet } from "lucide-react";
import { INTERVALS } from "@/lib/intervals";
import { nextCycle, shortDay } from "@/lib/schedule";

const MONTHLY = INTERVALS[1];
const PEOPLE = [["Asha", "Web hosting", 3], ["Bikram", "Gym pass", 8], ["Mei", "Studio rent", 15]] as const;
const FACTS = [
  ["See what was sent", "The history keeps a copy of every email, with the time it went out."],
  ["Know when one fails", "A failed email is tried three times. Then Mailuto tells you."],
  ["Replies come to you", "People answer straight to your inbox, and can unsubscribe in two taps."],
];

/** A working copy of the Paid button: press it and that person's reminder moves on a month. */
export default function Control() {
  const [dates, setDates] = useState<Date[]>([]);
  useEffect(() => {
    const now = new Date();
    setDates(PEOPLE.map(([, , days]) => new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + days))));
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <section id="in-control" className="mx-auto max-w-7xl px-4 pb-14 md:pb-20">
        <div className="grid gap-x-12 gap-y-7 rounded-[20px] bg-white p-5 ring-1 ring-line sm:p-10 lg:grid-cols-[2fr_3fr] lg:items-center">
          <div>
          <h2 className="max-w-[20ch] text-4xl font-extrabold tracking-tight md:text-5xl">Paid already? No reminder.</h2>
          <p className="mt-3 max-w-[55ch] text-lg text-ink-soft">One press skips this month and lines up the next. Go on, try it.</p>
          </div>
          <ul className="divide-y divide-line border-y border-line lg:border-y-0">
            {PEOPLE.map(([name, service], i) => (
              <li key={name} className="flex items-center gap-4 py-4">
                <div className="min-w-0 flex-1 sm:grid sm:grid-cols-2 sm:items-center">
                  <p><span className="font-display text-lg font-bold">{name}</span> <span className="block text-ink-soft">{service}</span></p>
                  <p className="min-h-[24px] text-sm sm:text-base">{dates[i] && <>Next email{" "}
                    <motion.span key={+dates[i]} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }} className="inline-block font-semibold">{shortDay(dates[i])}</motion.span></>}</p>
                </div>
                <button type="button" className="btn-secondary" aria-label={`Mark ${name} as paid`} onClick={() => setDates(dates.map((d, j) => (j === i ? nextCycle(d, MONTHLY) : d)))}>
                  <Wallet className="h-4 w-4" aria-hidden="true" /> Paid
                </button>
              </li>
            ))}
          </ul>
          <dl className="grid gap-6 border-line md:grid-cols-3 lg:col-span-2 lg:border-t lg:pt-8">
            {FACTS.map(([title, text]) => <div key={title}><dt className="font-display text-lg font-bold">{title}</dt><dd className="mt-1 text-ink-soft">{text}</dd></div>)}
          </dl>
        </div>
      </section>
    </MotionConfig>
  );
}
