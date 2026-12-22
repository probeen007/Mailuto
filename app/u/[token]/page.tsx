import type { Metadata } from "next";
import Logo from "@/components/art/logo";
import Uto from "@/components/art/uto";
import { readUnsubscribeToken } from "@/lib/unsubscribe";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };

export default function UnsubscribePage({ params, searchParams }: { params: { token: string }; searchParams: { done?: string } }) {
  const valid = readUnsubscribeToken(params.token) !== null;
  const done = valid && searchParams.done === "1";
  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-md flex-col items-center justify-center px-4 py-10 text-center">
      <Logo />
      <Uto pose={!valid ? "oops" : done ? "sleep" : "wave"} className="my-6 w-48" />
      <h1 className="text-3xl font-extrabold tracking-tight">
        {!valid ? "This link doesn't work" : done ? "You're unsubscribed" : "Stop these reminders?"}
      </h1>
      <p className="mt-3 text-lg text-ink-soft">
        {!valid ? "It may have been cut off. Try the link in your latest email." : done ? "You won't get these reminders again." : "You will no longer get this reminder by email."}
      </p>
      {valid && !done && (
        <form method="post" action={`/u/${params.token}/confirm`} className="mt-7">
          <button className="btn-primary px-6 text-lg">Unsubscribe</button>
        </form>
      )}
    </main>
  );
}
