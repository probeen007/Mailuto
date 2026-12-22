"use client";

import { useState } from "react";

/** Shows email HTML in a sandboxed frame: scripts can't run and its styles can't leak into the app. */
export default function EmailFrame({ html, className = "" }: { html: string; className?: string }) {
  const [height, setHeight] = useState(240);
  return (
    <iframe title="Email preview" sandbox="allow-same-origin" srcDoc={html} style={{ height }}
      onLoad={(e) => setHeight(Math.min(Math.max(e.currentTarget.contentDocument?.documentElement.scrollHeight ?? 240, 120), 640))}
      className={`w-full rounded-lg bg-white ring-1 ring-line ${className}`} />
  );
}
