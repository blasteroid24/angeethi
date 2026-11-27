"use client";

import { useEffect } from "react";
import { useStore } from "@/store/useStore";

/** Front-end-only toast. The live region is always mounted for screen readers. */
export function Toast() {
  const toast = useStore((s) => s.toast);
  const set = useStore((s) => s.set);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => set({ toast: null }), 6500);
    return () => window.clearTimeout(t);
  }, [toast, set]);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[65] flex justify-center px-4">
      {toast && (
        <div
          key={toast.id}
          role="status"
          className="pointer-events-auto w-full max-w-md animate-[toast-in_0.7s_cubic-bezier(0.22,1,0.36,1)] rounded-2xl border border-ember/40 bg-[#1a1411]/95 p-5 shadow-[0_20px_80px_rgba(0,0,0,0.6),0_0_40px_rgba(255,106,43,0.15)]"
        >
          <div className="flex items-start gap-4">
            <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-ember shadow-[0_0_12px_rgba(255,106,43,0.9)]" />
            <div className="flex-1">
              <p className="font-display text-xl text-ivory">{toast.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-ash">{toast.body}</p>
            </div>
            <button
              type="button"
              onClick={() => set({ toast: null })}
              className="label-caps text-ash hover:text-ivory"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
