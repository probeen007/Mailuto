import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import SignInButton from "@/components/auth/sign-in-button";
import Scene from "@/components/art/scene";
import { BlocksArt, CsvArt, HtmlArt, TextArt } from "@/components/art/kinds";
import Story from "@/components/landing/story";
import TryIt from "@/components/landing/try-it";
import Control from "@/components/landing/control";
import { SiteFooter, SiteHeader } from "@/components/landing/site-chrome";
import Faq from "@/components/landing/faq";
import { SITE_DESCRIPTION, SITE_URL, SUPPORT_EMAIL } from "@/lib/site";

// Only the home page is canonical here, so the vercel.app copy points to the real domain
export const metadata: Metadata = { alternates: { canonical: "/" }, openGraph: { type: "website", siteName: "Mailuto", locale: "en_US", url: "/" } };

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: "Mailuto", url: SITE_URL, logo: `${SITE_URL}/apple-icon.png`, email: SUPPORT_EMAIL },
    { "@type": "WebSite", "@id": `${SITE_URL}/#site`, name: "Mailuto", alternateName: "Mailutoo", url: SITE_URL, publisher: { "@id": `${SITE_URL}/#org` } },
    { "@type": "WebApplication", name: "Mailuto", url: SITE_URL, description: SITE_DESCRIPTION, applicationCategory: "BusinessApplication", operatingSystem: "Any", publisher: { "@id": `${SITE_URL}/#org` } },
  ],
};

const KINDS = [
  { title: "Drag and drop", text: "Move text, pictures and buttons into place. A preview updates next to them.", Art: BlocksArt, box: "md:col-span-3 bg-primary-200" },
  { title: "Just type", text: "Write a plain note, like a normal email.", Art: TextArt, box: "md:col-span-2 bg-primary-100" },
  { title: "Paste HTML", text: "Paste the code of an email you already have.", Art: HtmlArt, box: "md:col-span-2 bg-primary-100" },
  { title: "Import from Excel", text: "Save your sheet as a CSV file and upload it. You can use extra columns, such as an amount, in the email.", Art: CsvArt, box: "md:col-span-3 bg-primary-200" },
];

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA) }} />
      <SiteHeader />

      <main className="bg-white overflow-x-clip">
        <section className="days days-dark text-white"><div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 md:grid-cols-2 md:py-14 lg:gap-14">
          <div className="animate-slide-up">
            <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">Automatic payment and renewal reminders by email</h1>
            <p className="mt-5 max-w-[42ch] text-lg leading-relaxed text-primary-100">
              Write one reminder and import your customers from Excel. Mailuto fills in each name and due date, then sends it.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <SignInButton className="btn bg-white px-6 text-lg text-primary-800 hover:bg-primary-100">Sign in with Google <ArrowRight className="h-5 w-5" aria-hidden="true" /></SignInButton>
              <a href="#try-it" className="btn px-6 text-lg text-white ring-1 ring-inset ring-white/50 hover:bg-white/10">Try it first</a>
            </div>
          </div>
          <Scene className="w-full" />
        </div></section>

        <Story />
        <TryIt />
        <Control />

        <section className="mx-auto max-w-7xl px-4 pb-14 md:pb-20">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Write a reminder email or import from Excel</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-5">
            {KINDS.map(({ title, text, Art, box }) => (
              <article key={title} className={`reveal flex flex-col rounded-xl p-6 ${box}`}>
                <Art className="mb-4 h-40 w-full" />
                <h3 className="text-2xl font-semibold">{title}</h3>
                <p className="mt-1.5 max-w-[46ch]">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <Faq />

        <section className="days days-dark text-white">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 md:flex-row md:items-center md:py-20">
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Send your first automatic reminder</h2>
            <SignInButton className="btn bg-white px-6 text-lg text-primary-800 hover:bg-primary-100">Sign in with Google <ArrowRight className="h-5 w-5" aria-hidden="true" /></SignInButton>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
