"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { clamp } from "@/lib/utils";
import { rig } from "@/store/rig";
import { cn } from "@/lib/utils";

const STAGES = ["Raw", "Kissed", "Seared", "Charred"];

/** Scroll-scrubbed skewer over the finishing fire. Purely visual. */
export function Doneness() {
  const ref = useRef<HTMLElement>(null);
  const temp = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const stages = gsap.utils.toArray<HTMLElement>("[data-stage]");
      let last = -1;
      gsap.timeline({
        scrollTrigger: {
          trigger: ref.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            // camera arrives in the first third; then the skewer cooks
            const d = clamp((self.progress - 0.28) / 0.64);
            rig.doneness = d;
            if (temp.current) temp.current.textContent = String(Math.round(4 + d * 296));
            if (bar.current) bar.current.style.transform = `scaleX(${d})`;
            const s = d < 0.18 ? 0 : d < 0.5 ? 1 : d < 0.8 ? 2 : 3;
            if (s !== last) {
              last = s;
              stages.forEach((el, i) => (el.dataset.active = String(i === s)));
            }
          },
        },
      });
    },
    { scope: ref },
  );

  return (
    <section id="doneness" ref={ref} aria-labelledby="doneness-title" className="relative h-[280svh]">
      <div className="sticky top-0 flex h-svh items-end px-5 pb-[8svh] md:items-center md:px-10 md:pb-0">
        <div className="max-w-md rounded-3xl bg-gradient-to-t from-charcoal via-charcoal/80 to-transparent pt-10 md:bg-none md:pt-0">
          <p className="label-caps text-copper">04 — Doneness</p>
          <h2 id="doneness-title" className="display mt-4 text-[clamp(2.4rem,6vw,5rem)] text-ivory">
            Ninety seconds between <em className="text-ember-soft">raw</em> and ruin.
          </h2>
          <p className="mt-5 max-w-sm leading-relaxed text-ash">
            Scroll to turn the skewer. Our cooks read the colour, not the clock.
          </p>
          <div className="mt-8 flex items-end gap-3" aria-hidden>
            <span ref={temp} className="display text-6xl tabular-nums text-ivory md:text-7xl">
              4
            </span>
            <span className="mb-2 font-display text-2xl text-ember">°C</span>
            <span className="label-caps mb-3 ml-2 text-[0.55rem] text-ash">surface · illustrative</span>
          </div>
          <div aria-hidden className="mt-5 h-px w-full bg-ivory/10">
            <div ref={bar} className="h-full origin-left scale-x-0 bg-gradient-to-r from-[#d77c78] via-ember to-[#2a150b]" />
          </div>
          <ol className="mt-4 grid grid-cols-4 gap-2" aria-label="Stages of doneness">
            {STAGES.map((s, i) => (
              <li
                key={s}
                data-stage
                data-active={i === 0}
                className={cn(
                  "label-caps text-[0.6rem] text-ash transition-colors duration-500 data-[active=true]:text-ivory",
                )}
              >
                {s}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
