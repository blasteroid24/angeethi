"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { lockScroll } from "@/lib/scroll";
import { rig } from "@/store/rig";
import { useStore } from "@/store/useStore";

const EMBERS = 12;

/**
 * Ember-count percent loader. Counts up while the scene compiles, then
 * fades out of total darkness and hands over to the ignition sequence.
 */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const pct = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const dots = useRef<HTMLSpanElement[]>([]);
  const counter = useRef({ v: 0 });
  const finished = useRef(false);
  const webgl = useStore((s) => s.webgl);
  const ready = useStore((s) => s.sceneReady);

  const render = () => {
    const v = counter.current.v;
    if (pct.current) pct.current.textContent = String(Math.round(v)).padStart(2, "0");
    const lit = Math.round((v / 100) * EMBERS);
    if (count.current) count.current.textContent = String(lit).padStart(2, "0");
    dots.current.forEach((d, i) => d && (d.dataset.lit = String(i < lit)));
  };

  useGSAP(() => {
    lockScroll(true);
    gsap.to(counter.current, { v: 84, duration: 2.4, ease: "power2.out", onUpdate: render });
  });

  useEffect(() => {
    if (webgl === null) return;
    const finish = () => {
      if (finished.current) return;
      finished.current = true;
      gsap.killTweensOf(counter.current);
      gsap
        .timeline()
        .to(counter.current, { v: 100, duration: 0.7, ease: "power1.inOut", onUpdate: render })
        .to(root.current, { autoAlpha: 0, duration: rig.reduced ? 0.3 : 1.1, ease: "power2.inOut" }, "+=0.25")
        .add(() => {
          lockScroll(false);
          useStore.getState().set({ loaderDone: true });
          ScrollTrigger.refresh();
        });
    };
    if (webgl === false || ready) {
      finish();
      return;
    }
    // Safety net: never trap the visitor behind the loader.
    const t = window.setTimeout(finish, 9000);
    return () => window.clearTimeout(t);
  }, [webgl, ready]);

  return (
    <div
      ref={root}
      className="js-only fixed inset-0 z-[70] flex flex-col items-center justify-center bg-charcoal"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <p className="label-caps text-ash">Lighting the coals</p>
      <p className="display mt-6 text-[clamp(4.5rem,18vw,11rem)] tabular-nums text-ivory">
        <span ref={pct}>00</span>
        <span className="align-top text-[0.35em] text-ember">%</span>
      </p>
      <div className="mt-8 flex gap-2.5" aria-hidden>
        {Array.from({ length: EMBERS }, (_, i) => (
          <span
            key={i}
            ref={(el) => {
              if (el) dots.current[i] = el;
            }}
            data-lit="false"
            className="size-1.5 rounded-full bg-[#2a211c] transition-[background-color,box-shadow] duration-500 data-[lit=true]:bg-ember data-[lit=true]:shadow-[0_0_10px_2px_rgba(255,106,43,0.7)]"
          />
        ))}
      </div>
      <p className="label-caps mt-5 text-ash">
        <span ref={count}>00</span> / {EMBERS} embers
      </p>
    </div>
  );
}
