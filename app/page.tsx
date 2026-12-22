import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SignInButton from "@/components/auth/sign-in-button";
import Logo from "@/components/art/logo";
import Machine from "@/components/art/machine";
import Uto from "@/components/art/uto";
import { BlocksArt, CsvArt, HtmlArt, TextArt } from "@/components/art/kinds";
import Story from "@/components/landing/story";
import TryIt from "@/components/landing/try-it";
import Control from "@/components/landing/control";

const KINDS = [
  { title: "Drag and drop", text: "Move text, pictures and buttons into place, and see the email take shape beside them.", Art: BlocksArt, box: "md:col-span-3 bg-accent-100" },
  { title: "Just type", text: "A plain note is often all a reminder needs.", Art: TextArt, box: "md:col-span-2 bg-white ring-1 ring-line" },
  { title: "Paste HTML", text: "Already have a design? Paste its code and send it as it is.", Art: HtmlArt, box: "md:col-span-2 bg-white ring-1 ring-line" },
  { title: "Import your list", text: "Upload a CSV file. Extra columns, such as an amount, can go in the email too.", Art: CsvArt, box: "md:col-span-3 bg-primary-100" },
];

export default function HomePage() {
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-paper">
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
          <Link href="/" aria-label="Mailuto home"><Logo /></Link>
          <div className="flex items-center gap-1 sm:gap-3">
            <a href="#how-it-works" className="hidden px-3 py-2 font-semibold hover:text-primary-700 md:block">How it works</a>
            <a href="#try-it" className="hidden px-3 py-2 font-semibold hover:text-primary-700 md:block">Try it</a>
            <SignInButton className="btn-secondary">Sign in</SignInButton>
          </div>
        </nav>
      </header>

      <main className="overflow-x-clip">
        <section className="bg-primary-200"><div className="mx-auto grid max-w-7xl items-center gap-4 px-4 pb-6 pt-10 md:grid-cols-2 md:py-8 lg:gap-8">
          <div className="animate-slide-up">
            <h1 className="text-5xl font-extrabold leading-[1.02] tracking-tight lg:text-7xl">Reminders that send themselves</h1>
            <p className="mt-5 max-w-[42ch] text-lg leading-relaxed text-ink md:text-xl">
              Drag together one email and add your people. Mailuto fills in names and dates, then sends it on the day.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <SignInButton className="btn-primary px-6 text-lg">Sign in with Google <ArrowRight className="h-5 w-5" aria-hidden="true" /></SignInButton>
              <a href="#try-it" className="btn-secondary px-6 text-lg">Try it first</a>
            </div>
          </div>
          <Machine className="w-full" />
        </div></section>

        <Story />
        <TryIt />
        <Control />

        <section className="mx-auto max-w-7xl px-4">
          <h2 className="text-4xl font-extrabold tracking-tight md:text-5xl">Bring what you have</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-5">
            {KINDS.map(({ title, text, Art, box }) => (
              <article key={title} className={`reveal flex flex-col rounded-[20px] p-6 ${box}`}>
                <Art className="mb-4 h-40 w-full" />
                <h3 className="text-2xl font-bold">{title}</h3>
                <p className="mt-1.5 max-w-[46ch] text-ink-soft">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 md:py-20">
          <div className="reveal grid items-center gap-6 rounded-[20px] bg-primary-200 p-8 md:grid-cols-2 md:px-14 md:py-8">
            <div>
              <h2 className="max-w-[16ch] text-4xl font-extrabold tracking-tight md:text-5xl">Hand over the next reminder</h2>
              <SignInButton className="btn-primary mt-7 px-6 text-lg">Sign in with Google <ArrowRight className="h-5 w-5" aria-hidden="true" /></SignInButton>
            </div>
            <Uto pose="run" className="mx-auto w-full max-w-[260px]" />
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-ink-soft">
          <Logo className="text-xl" />
          <a href="mailto:support@mailuto.com" className="py-2 font-semibold hover:text-primary-700">Support</a>
          <p className="text-sm">© {new Date().getFullYear()} Mailuto</p>
        </div>
      </footer>
    </>
  );
}
