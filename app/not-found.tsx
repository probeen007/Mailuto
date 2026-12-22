import Link from "next/link";
import Uto from "@/components/art/uto";

export default function NotFound() {
  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center px-4 text-center">
      <Uto pose="oops" className="w-56" />
      <h1 className="mt-6 text-4xl font-extrabold">No such address</h1>
      <p className="mt-2 text-ink-soft">This page does not exist, or it has moved.</p>
      <Link href="/" className="btn-primary mt-6">Go to the home page</Link>
    </main>
  );
}
