"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export function EssayDrawer({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const canUseDOM = typeof window !== "undefined";

  useEffect(() => {
    if (!open) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open || !canUseDOM) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title || "Essay details"}
      className="fixed inset-0 z-[200] flex items-end justify-center"
    >
      <button
        type="button"
        aria-label="Close drawer"
        className="absolute inset-0 bg-background/80 opacity-100 backdrop-blur-[2px] animate-[fade-in_200ms_ease-out]"
        onClick={onClose}
      />
      <section
        className="relative flex h-[90vh] w-full max-w-[1120px] flex-col overflow-hidden rounded-t-2xl border border-b-0 border-border/50 bg-card shadow-2xl animate-[drawer-in_120ms_ease-out] sm:h-[92vh]"
      >
        <header className="flex shrink-0 items-center justify-between px-4 py-3 sm:px-5">
          <h2 className="min-w-0 flex-1 truncate text-[15px] font-medium">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="ml-4 shrink-0 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 sm:px-5">{children}</div>
      </section>
    </div>,
    document.body,
  );
}
