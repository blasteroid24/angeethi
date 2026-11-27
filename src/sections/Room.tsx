"use client";

import { useRef } from "react";
import { site } from "@/data/site";
import { gsap, useGSAP } from "@/lib/gsap";

/** Slow dolly through the dining room; ambience captions drift past. */
export function Room() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const caps = gsap.utils.toArray<HTMLElement>("[data-caption]");
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom bottom", scrub: 1 },
      });
      caps.forEach((c, i) => {
        const at = 0.12 + i * 0.27;
        tl.fromTo(c, { autoAlpha: 0, y: 40, filter: "blur(6px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.08 }, at).to(
          c,
          { autoAlpha: 0, y: -40, filter: "blur(6px)", duration: 0.08 },
          at + 0.17,
        );
      });
      tl.to({}, { duration: 0.0001 }, 1);
    },
    { scope: ref },
  );
  return (
    <section id="the-room" ref={ref} aria-labelledby="room-title" className="relative h-[340svh]">
      <div className="sticky top-0 flex h-svh flex-col justify-between px-5 pt-[calc(var(--nav-h)+3rem)] pb-[10svh] md:px-10">
        <div>
          <p className="label-caps text-copper">07 — The Room</p>
          <h2 id="room-title" className="mt-3 font-display text-2xl text-ivory/90 md:text-3xl">
            Forty seats, <em className="text-ember-soft">one hearth.</em>
          </h2>
        </div>
        <ul className="relative h-40">
          {site.ambience.map((a, i) => (
            <li
              key={a}
              data-caption
              className={`display absolute inset-x-0 bottom-0 max-w-3xl text-[clamp(2rem,5.5vw,4.6rem)] text-ivory ${
                i % 2 ? "md:left-auto md:text-right" : ""
              }`}
            >
              {a}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
