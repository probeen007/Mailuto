import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SignInButton from "@/components/auth/sign-in-button";
import Logo from "@/components/art/logo";
import Scene from "@/components/art/scene";
import { BlocksArt, CsvArt, HtmlArt, TextArt } from "@/components/art/kinds";
import Story from "@/components/landing/story";
import TryIt from "@/components/landing/try-it";
import Control from "@/components/landing/control";

const KINDS = [
  { title: "Drag and drop", text: "Move text, pictures and buttons into place. A preview updates next to them.", Art: BlocksArt, box: "md:col-span-3 bg-primary-200" },
  { title: "Just type", text: "Write a plain note, like a normal email.", Art: TextArt, box: "md:col-span-2 bg-primary-100" },
  { title: "Paste HTML", text: "Paste the code of an email you already have.", Art: HtmlArt, box: "md:col-span-2 bg-primary-100" },
  { title: "Import your list", text: "Upload a CSV file. You can use extra columns, such as an amount, in the email.", Art: CsvArt, box: "md:col-span-3 bg-primary-200" },
];

export default function HomePage() {
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-white">
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
          <Link href="/" aria-label="Mailuto home"><Logo /></Link>
          <div className="flex items-center gap-1 sm:gap-3">
            <a href="#how-it-works" className="hidden px-3 py-2 font-semibold hover:text-primary-700 md:block">How it works</a>
            <a href="#try-it" className="hidden px-3 py-2 font-semibold hover:text-primary-700 md:block">Try it</a>
            <SignInButton className="btn-secondary">Sign in</SignInButton>
          </div>
        </nav>
      </header>

      <main className="bg-white overflow-x-clip">
        <section className="days days-dark text-white"><div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 md:grid-cols-2 md:py-14 lg:gap-14">
          <div className="animate-slide-up">
            <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">Email reminders, sent on the day you choose</h1>
            <p className="mt-5 max-w-[42ch] text-lg leading-relaxed text-primary-100">
              Write one email and add your customers. Mailuto fills in each name and due date, then sends it.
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
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Write an email or import a list</h2>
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

        <section className="days days-dark text-white">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 md:flex-row md:items-center md:py-20">
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Set up your first reminder</h2>
            <SignInButton className="btn bg-white px-6 text-lg text-primary-800 hover:bg-primary-100">Sign in with Google <ArrowRight className="h-5 w-5" aria-hidden="true" /></SignInButton>
          </div>
        </section>
      </main>

      <footer className="bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-ink-soft">
          <Logo className="text-xl" />
          <a href="mailto:support@mailuto.com" className="py-2 font-semibold hover:text-primary-700">Support</a>
          <p className="text-sm">© {new Date().getFullYear()} Mailuto</p>
        </div>
      </footer>
    </>
  );
}
