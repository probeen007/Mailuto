"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState("Copy");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("Copied");
    } catch {
      setState("Select the text to copy it");
    }
    setTimeout(() => setState("Copy"), 2500);
  };
  const Icon = state === "Copied" ? Check : Copy;
  return (
    <button type="button" onClick={copy} className="btn-secondary" aria-label={state === "Copy" ? `Copy the ${label}` : undefined}>
      <Icon className="h-4 w-4" aria-hidden="true" /> <span aria-live="polite">{state}</span>
    </button>
  );
}
