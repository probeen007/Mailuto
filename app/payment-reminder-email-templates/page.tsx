import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import SignInButton from "@/components/auth/sign-in-button";
import CopyButton from "@/components/landing/copy-button";
import { SiteFooter, SiteHeader } from "@/components/landing/site-chrome";
import { SITE_URL } from "@/lib/site";

const PATH = "/payment-reminder-email-templates";
const title = "Payment Reminder Email Templates to Copy";
const description = "Copy a payment reminder email for a client, tenant, member or student. Samples for due dates, late payments, rent, insurance renewals and fees.";

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: PATH },
  openGraph: { type: "article", siteName: "Mailuto", locale: "en_US", url: PATH, title, description, images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }] },
};

const TEMPLATES = [
  { id: "before-due-date", title: "Payment reminder before the due date", when: "Send it 3 to 7 days before the payment is due.",
    subject: "Your [Service] payment is due on [Due date]",
    body: "Hi [Name],\n\nThis is a reminder that your payment of [amount] for [Service] is due on [Due date].\n\nIf you have already paid, please ignore this email. If you have a question, just reply.\n\nThank you,\n[Your name]" },
  { id: "late-payment", title: "Late payment reminder email to a client", when: "Send it a few days after a missed due date.",
    subject: "Payment for [Service] was due on [Due date]",
    body: "Hi [Name],\n\nWe have not received your payment of [amount] for [Service], which was due on [Due date].\n\nCould you send it this week, or reply with the date we can expect it? If you have already paid, please send us the receipt so we can update our records.\n\nThank you,\n[Your name]" },
  { id: "rent", title: "Rent reminder email to a tenant", when: "Send it about 5 days before rent is due.",
    subject: "Rent is due on [Due date]",
    body: "Hi [Name],\n\nYour rent of [amount] for [Service] is due on [Due date].\n\nPlease use the same payment method as last month. If you expect a delay, reply to this email before the due date.\n\nThank you,\n[Your name]" },
  { id: "insurance-renewal", title: "Insurance renewal reminder email", when: "Send it 30 days before the policy ends, and again at 7 days.",
    subject: "Your [Service] policy is due for renewal on [Due date]",
    body: "Hi [Name],\n\nYour [Service] policy is due for renewal on [Due date]. The premium is [amount].\n\nPlease pay before that date so that your cover does not lapse. If your address, phone number or nominee has changed, reply and I will update your policy.\n\nRegards,\n[Your name]" },
  { id: "membership-renewal", title: "Membership or subscription renewal reminder", when: "Send it 7 days before the membership ends.",
    subject: "Your [Service] membership ends on [Due date]",
    body: "Hi [Name],\n\nYour [Service] membership ends on [Due date]. To keep it active, please renew for [amount] before then.\n\nIf you do not want to renew, reply and let us know.\n\nThank you,\n[Your name]" },
  { id: "fee", title: "Fee reminder email to parents or students", when: "Send it a week before the fee is due.",
    subject: "[Service] fee is due on [Due date]",
    body: "Dear [Name],\n\nThe fee of [amount] for [Service] is due on [Due date].\n\nPlease pay on or before this date. If you have already paid, thank you, and please ignore this email.\n\nRegards,\n[Your name]" },
];

const SCHEMA = {
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: [{ "@type": "ListItem", position: 1, name: "Mailuto", item: SITE_URL }, { "@type": "ListItem", position: 2, name: title, item: SITE_URL + PATH }],
};

export default function TemplatesGuide() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA) }} />
      <SiteHeader />
      <main className="bg-white">
        <section className="days days-dark text-white">
          <div className="mx-auto max-w-7xl px-4 py-12 md:py-16">
            <h1 className="max-w-[20ch] text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">Payment reminder email templates</h1>
            <p className="mt-5 max-w-[58ch] text-lg leading-relaxed text-primary-100">
              Copy a sample, then replace the words in [brackets] with your own details. Each one says what is due, how much and when.
            </p>
          </div>
        </section>

        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:py-16 lg:grid-cols-[1fr_2.6fr]">
          <nav aria-label="Templates on this page" className="lg:sticky lg:top-24 lg:self-start">
            <ul className="space-y-1">
              {TEMPLATES.map((t) => <li key={t.id}><a href={`#${t.id}`} className="flex min-h-[44px] items-center rounded-lg px-3 font-medium leading-snug text-ink-soft hover:bg-primary-50 hover:text-ink">{t.title}</a></li>)}
            </ul>
          </nav>

          <div className="min-w-0 space-y-12">
            {TEMPLATES.map((t) => (
              <article key={t.id} id={t.id} className="scroll-mt-24">
                <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{t.title}</h2>
                <p className="mt-2 text-lg text-ink-soft">{t.when}</p>
                <div className="mt-4 rounded-xl bg-primary-50 ring-1 ring-line">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
                    <p className="min-w-0 break-words"><span className="text-ink-soft">Subject:</span> <strong className="font-semibold">{t.subject}</strong></p>
                    <CopyButton text={`Subject: ${t.subject}\n\n${t.body}`} label={t.title} />
                  </div>
                  <p className="whitespace-pre-line px-5 py-5 leading-relaxed">{t.body}</p>
                </div>
              </article>
            ))}

            <section>
              <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">How to write a payment reminder email</h2>
              <ul className="mt-4 max-w-[65ch] list-disc space-y-2 pl-5 text-lg text-ink-soft marker:text-primary-600">
                <li>Put the due date in the subject, so people see it without opening the email.</li>
                <li>Name the service and the amount. The reader should not have to look anything up.</li>
                <li>Say how to pay, or add a button that opens your payment page.</li>
                <li>Tell people who have already paid to ignore the email.</li>
                <li>Ask for a reply if they expect a delay.</li>
              </ul>
            </section>
          </div>
        </div>

        <section className="days days-dark text-white">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Send these reminders automatically</h2>
              <p className="mt-3 max-w-[52ch] text-lg text-primary-100">Mailuto fills in each name, amount and due date, then emails every customer on their own date.</p>
            </div>
            <SignInButton className="btn bg-white px-6 text-lg text-primary-800 hover:bg-primary-100">Sign in with Google <ArrowRight className="h-5 w-5" aria-hidden="true" /></SignInButton>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
