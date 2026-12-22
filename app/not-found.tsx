import Link from "next/link";
import Logo from "@/components/art/logo";

export default function NotFound() {
  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center px-4 text-center">
      <Logo />
      <h1 className="mt-6 text-4xl font-semibold">Page not found</h1>
      <p className="mt-2 text-ink-soft">Check the address, or go back to the home page.</p>
      <Link href="/" className="btn-primary mt-6">Home page</Link>
    </main>
  );
}
