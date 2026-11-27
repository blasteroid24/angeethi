"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { gsap } from "@/lib/gsap";
import { rig } from "@/store/rig";

const query = "(hover: hover) and (pointer: fine)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(query);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/** Ember-glow cursor for fine pointers. Disabled on touch. */
export function Cursor() {
  const fine = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
  const glow = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // pointer parallax for the camera works everywhere a mouse exists
    const onMove = (e: PointerEvent) => {
      rig.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      rig.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => {
    if (!fine || !glow.current || !dot.current) return;
    document.documentElement.classList.add("has-ember-cursor");
    const gx = gsap.quickTo(glow.current, "x", { duration: 0.6, ease: "power3.out" });
    const gy = gsap.quickTo(glow.current, "y", { duration: 0.6, ease: "power3.out" });
    const dx = gsap.quickTo(dot.current, "x", { duration: 0.12, ease: "power3.out" });
    const dy = gsap.quickTo(dot.current, "y", { duration: 0.12, ease: "power3.out" });
    let hot = false;
    const onMove = (e: PointerEvent) => {
      gx(e.clientX);
      gy(e.clientY);
      dx(e.clientX);
      dy(e.clientY);
      const t = e.target as Element | null;
      const interactive =
        !!t?.closest?.("a, button, input, select, label, [role='radio'], [data-cursor]") ||
        document.body.dataset.cursor === "pointer";
      if (interactive !== hot) {
        hot = interactive;
        gsap.to(glow.current, { scale: hot ? 1.9 : 1, opacity: hot ? 1 : 0.75, duration: 0.5 });
        gsap.to(dot.current, { scale: hot ? 0.4 : 1, duration: 0.3 });
      }
    };
    const onLeave = () => gsap.to([glow.current, dot.current], { opacity: 0, duration: 0.4 });
    const onEnter = () => gsap.to([glow.current, dot.current], { opacity: 0.8, duration: 0.4 });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerenter", onEnter);
    return () => {
      document.documentElement.classList.remove("has-ember-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerenter", onEnter);
    };
  }, [fine]);

  if (!fine) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed top-0 left-0 z-[80]">
      <div
        ref={glow}
        className="absolute -top-10 -left-10 size-20 rounded-full opacity-0 mix-blend-screen"
        style={{
          background:
            "radial-gradient(circle, rgba(255,176,112,0.55) 0%, rgba(255,106,43,0.28) 35%, rgba(255,106,43,0) 70%)",
        }}
      />
      <div ref={dot} className="absolute -top-[3px] -left-[3px] size-1.5 rounded-full bg-ivory opacity-0" />
    </div>
  );
}
