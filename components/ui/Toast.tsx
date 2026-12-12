"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { Check, X } from "lucide-react";
import { create } from "zustand";
import { useT } from "@/lib/i18n/I18nProvider";
import { IconButton } from "./IconButton";

export interface ToastOptions {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  success?: boolean;
  celebrate?: boolean;
}

type Notice = ToastOptions & { id: number };

// Transient, never persisted or synced. Each new notice gets its own timers.
const useToastStore = create<{ toast: Notice | null }>(() => ({ toast: null }));
let nextId = 1;

export function showToast(options: ToastOptions) {
  useToastStore.setState({ toast: { ...options, id: nextId++ } });
}

const AUTO_DISMISS_MS = 6000;
const EXIT_MS = 160;

function ToastSlip({ toast }: { toast: Notice }) {
  const t = useT();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (!closing && (hovered || focused)) return;
    const timer = window.setTimeout(() => {
      if (!closing) setClosing(true);
      else if (useToastStore.getState().toast === toast) useToastStore.setState({ toast: null });
    }, closing ? EXIT_MS : AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [toast, hovered, focused, closing]);

  return (
    <div
      inert={closing}
      data-closing={closing}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={() => setFocused(false)}
      className="toast-slip slip pointer-events-auto flex w-full max-w-md items-center gap-2 border border-border bg-card py-1.5 pl-4 pr-1.5"
    >
      <span aria-hidden="true" className="pin -top-[4px] left-[11px]" style={{ "--pin-color": "var(--accent)" } as CSSProperties} />
      {toast.success && (
        <span aria-hidden="true" className="relative grid size-6 shrink-0 place-items-center rounded-full bg-success/10 text-success">
          <Check className="success-check size-4" strokeWidth={3} />
          {toast.celebrate && <span className="paper-burst"><i /><i /><i /><i /><i /><i /></span>}
        </span>
      )}
      <p className="min-w-0 flex-1 truncate text-body font-semibold text-heading">{toast.message}</p>
      {toast.actionLabel && toast.onAction && (
        <button
          type="button"
          onClick={() => {
            setClosing(true);
            toast.onAction?.();
          }}
          className="link-text inline-flex h-8 shrink-0 items-center rounded-[var(--radius)] px-2.5 text-body pointer-coarse:h-11"
        >
          {toast.actionLabel}
        </button>
      )}
      <IconButton aria-label={t.toast.dismiss} onClick={() => setClosing(true)}>
        <X className="h-4 w-4" aria-hidden="true" />
      </IconButton>
    </div>
  );
}

export function ToastHost() {
  const toast = useToastStore((s) => s.toast);
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-4 md:bottom-6"
    >
      {toast && <ToastSlip key={toast.id} toast={toast} />}
    </div>
  );
}
