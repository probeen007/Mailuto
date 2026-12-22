"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { signInWithGoogle } from "@/app/actions/auth";
import MailLoader from "@/components/ui/mail-loader";

export default function SignInButton({ children, className }: { children: React.ReactNode; className?: string }) {
  const [pending, setPending] = useState(false);

  const handleClick = async () => {
    setPending(true);
    try {
      await signInWithGoogle();
    } catch {
      setPending(false);
    }
  };

  return (
    <>
      <button type="button" onClick={handleClick} disabled={pending} className={className}>{children}</button>
      {pending && createPortal(<MailLoader full label="Opening Google sign-in" />, document.body)}
    </>
  );
}
