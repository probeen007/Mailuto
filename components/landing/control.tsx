"use client";

import { useEffect, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Wallet } from "lucide-react";
import { INTERVALS } from "@/lib/intervals";
import { nextCycle, shortDay } from "@/lib/schedule";

const MONTHLY = INTERVALS[1];
const PEOPLE = [["Emma", "Web hosting", 3], ["Lucas", "Gym pass", 8], ["Sofia", "Studio rent", 15]] as const;
const FACTS = [
  ["See every sent email", "The history keeps a copy of each email and the time it was sent."],
  ["Find failed emails", "Mailuto tries a failed email three times, then lists it on your dashboard with the reason."],
  ["Get the replies", "Replies go to your own inbox. Every reminder has an unsubscribe link."],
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
      <section id="in-control" className="mx-auto max-w-7xl px-4 py-14 md:py-20">
        <div className="grid gap-x-12 gap-y-7 rounded-xl bg-white p-5 ring-1 ring-line sm:p-10 lg:grid-cols-[2fr_3fr] lg:items-center">
          <div>
          <h2 className="max-w-[20ch] text-3xl font-semibold tracking-tight md:text-4xl">Skip the reminder when a customer pays</h2>
          <p className="mt-3 max-w-[55ch] text-lg text-ink-soft">Press Paid below. That person gets no email this time, and their date moves to the next one.</p>
          </div>
          <ul className="divide-y divide-line border-y border-line lg:border-y-0">
            {PEOPLE.map(([name, service], i) => (
              <li key={name} className="flex items-center gap-4 py-4">
                <div className="min-w-0 flex-1 sm:grid sm:grid-cols-2 sm:items-center">
                  <p><span className="text-lg font-semibold">{name}</span> <span className="block text-ink-soft">{service}</span></p>
                  <p className="min-h-[24px] text-sm sm:text-base">{dates[i] && <>Next email{" "}
                    <motion.span key={+dates[i]} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.25 }} className="inline-block font-semibold">{shortDay(dates[i])}</motion.span></>}</p>
                </div>
                <button type="button" className="btn-secondary" aria-label={`Mark ${name} as paid`} onClick={() => setDates(dates.map((d, j) => (j === i ? nextCycle(d, MONTHLY) : d)))}>
                  <Wallet className="h-4 w-4" aria-hidden="true" /> Paid
                </button>
              </li>
            ))}
          </ul>
          <dl className="grid gap-6 border-line md:grid-cols-3 lg:col-span-2 lg:border-t lg:pt-8">
            {FACTS.map(([title, text]) => <div key={title}><dt className="text-lg font-semibold">{title}</dt><dd className="mt-1 text-ink-soft">{text}</dd></div>)}
          </dl>
        </div>
      </section>
    </MotionConfig>
  );
}
