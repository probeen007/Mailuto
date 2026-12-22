import Link from "next/link";
import { CodeXml } from "lucide-react";
import SignInButton from "@/components/auth/sign-in-button";
import Logo from "@/components/art/logo";
import { SUPPORT_EMAIL } from "@/lib/site";

const LINK = "py-2 font-semibold hover:text-primary-700";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <Link href="/" aria-label="Mailuto home"><Logo /></Link>
        <div className="flex items-center gap-6">
          <Link href="/#how-it-works" className={`hidden md:block ${LINK}`}>How it works</Link>
          <Link href="/payment-reminder-email-templates" className={`hidden md:block ${LINK}`}>Email templates</Link>
          <SignInButton className="btn-secondary">Sign in</SignInButton>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-8 text-ink-soft">
        <Link href="/" aria-label="Mailuto home"><Logo className="text-xl" /></Link>
        <Link href="/payment-reminder-email-templates" className={LINK}>Payment reminder email templates</Link>
        <a href={`mailto:${SUPPORT_EMAIL}`} className={LINK}>Support</a>
        <div className="flex items-center gap-2 text-sm">
          <p>© {new Date().getFullYear()} Mailuto</p>
          <a href="https://www.prabin-bhattarai.com.np/" target="_blank" rel="noopener" title="Developer portfolio" aria-label="Developer portfolio" className="grid h-11 w-11 place-items-center rounded-lg hover:text-primary-700"><CodeXml size={20} aria-hidden /></a>
        </div>
      </div>
    </footer>
  );
}
