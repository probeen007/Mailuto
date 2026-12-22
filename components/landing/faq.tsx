import { ChevronDown } from "lucide-react";
import { SUPPORT_EMAIL } from "@/lib/site";

const QUESTIONS = [
  ["What kinds of reminders can I send?", "Any reminder with a date that repeats. Examples are payment, rent and fee reminders, insurance and membership renewal reminders, and subscription renewals."],
  ["Can each customer have their own due date?", "Yes. Everyone in a group gets the same email, and each person has their own send date and due date."],
  ["Can I send automatic reminder emails from Excel?", "Yes. Save your Excel or Google Sheets list as a CSV file and upload it. Mailuto then emails each person on their date. A sample file shows the right columns."],
  ["What if a customer has already paid?", "Press Paid next to their name. Mailuto skips that email and moves them to their next date."],
  ["What time do the emails go out?", "Mailuto sends once a day. You choose the date, not the hour."],
  ["Can customers reply or unsubscribe?", "Yes. Replies go to the email address you sign in with, and every reminder has an unsubscribe link."],
];

export default function Faq() {
  return (
    <section id="questions" className="mx-auto max-w-7xl scroll-mt-16 px-4 pb-14 md:pb-20">
      <div className="grid gap-6 lg:grid-cols-[2fr_3fr] lg:gap-12">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Common questions</h2>
          <p className="mt-3 text-lg text-ink-soft">Ask anything else at <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-primary-700 underline underline-offset-4">{SUPPORT_EMAIL}</a>.</p>
        </div>
        <div className="divide-y divide-line">
          {QUESTIONS.map(([question, answer], i) => (
            <details key={question} open={i === 0} className="group py-1">
              <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
                <h3 className="text-lg font-semibold">{question}</h3>
                <ChevronDown className="h-5 w-5 shrink-0 text-primary-700 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="max-w-[60ch] pb-4 text-ink-soft">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
