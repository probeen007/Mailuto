"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

interface ModalProps {
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
  size?: "md" | "lg" | "xl";
}

const SIZES = { md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-6xl" };

/** Native <dialog>: the browser handles focus trapping, Escape and the inert page behind it. */
export default function Modal({ title, description, onClose, children, size = "md" }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); onClose(); } }}
      className={`m-auto w-[calc(100%-1.5rem)] ${SIZES[size]} max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain rounded-[20px] bg-white p-0 text-ink animate-scale-in`}
    >
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-white px-5 py-4 sm:px-6">
        <div>
          <h2 id={id} className="text-xl font-bold">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-ink-soft">{description}</p>}
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="btn-icon -mr-2 -mt-1 shrink-0">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </dialog>
  );
}

/** Sticky action row for the bottom of a modal. */
export function ModalActions({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 -mx-5 !-mb-5 !mt-6 flex justify-end gap-3 border-t border-line bg-white px-5 py-4 sm:-mx-6 sm:!-mb-6 sm:px-6">
      {children}
    </div>
  );
}
