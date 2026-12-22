"use client";

import { useEffect } from "react";
import { CheckCircle, XCircle, X } from "lucide-react";

interface ToastProps {
  message: string;
  type: "success" | "error" | "info";
  onClose: () => void;
}

export default function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  const Icon = type === "error" ? XCircle : CheckCircle;
  return (
    <div role={type === "error" ? "alert" : "status"}
      className="fixed inset-x-4 top-4 z-[60] mx-auto flex max-w-md items-center gap-3 rounded-xl bg-ink px-4 py-3 text-white animate-slide-up">
      <Icon className={`h-5 w-5 shrink-0 ${type === "error" ? "text-red-300" : "text-accent-300"}`} />
      <p className="flex-1 text-sm font-medium">{message}</p>
      <button type="button" onClick={onClose} aria-label="Dismiss" className="p-1"><X className="h-4 w-4" /></button>
    </div>
  );
}
