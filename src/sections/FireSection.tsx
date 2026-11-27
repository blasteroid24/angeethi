"use client";

import { useRef } from "react";
import { site } from "@/data/site";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * The Fire: macro shots of coals → tandoor → skewers (camera driven by the
 * section progress). Callouts arrive in sync, each drawing a thin line toward
 * the subject framed on the right.
 */
export function FireSection() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const callouts = gsap.utils.toArray<HTMLElement>("[data-callout]");
      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        // same range as the camera director, so callouts land on their shots
        scrollTrigger: { trigger: ref.current, start: "top 65%", end: "bottom 65%", scrub: 1 },
      });
      // windows centred on the camera keyframes (coals .25, tandoor .5, skewers .75)
      const windows = [0.2, 0.45, 0.7];
      callouts.forEach((el, i) => {
        const line = el.querySelector("[data-line]");
        const text = el.querySelectorAll("[data-text]");
        const at = windows[i];
        tl.fromTo(text, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.06, stagger: 0.015 }, at)
          .fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 0.07, ease: "power1.inOut" }, at + 0.02)
          .to([...text, line], { autoAlpha: 0, y: -20, duration: 0.05, ease: "power1.in" }, at + 0.2);
      });
      tl.to({}, { duration: 0.0001 }, 1); // normalise timeline length to 1
      gsap.fromTo(
        "[data-fire-intro]",
        { autoAlpha: 1 },
        {
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top 50%", end: "top 0%", scrub: true },
        },
      );
    },
    { scope: ref },
  );

  return (
    <section id="the-fire" ref={ref} aria-labelledby="fire-title" className="relative h-[420svh]">
      <div className="sticky top-0 h-svh overflow-hidden px-5 md:px-10">
        <div data-fire-intro className="absolute top-[18svh] left-5 max-w-lg md:left-10">
          <p className="label-caps mb-5 text-copper">02 — The Fire</p>
          <h2 id="fire-title" className="display text-[clamp(2.6rem,7vw,6rem)] text-ivory">
            Charcoal. Clay. <em className="text-ember-soft">Patience.</em>
          </h2>
          <p className="mt-6 max-w-sm leading-relaxed text-ash">
            No gas, no shortcuts. Every plate passes over an open angeethi or through the mouth of the tandoor.
          </p>
        </div>
        <ul className="relative h-full">
          {site.fireCallouts.map((c, i) => (
            <li
              key={c.label}
              data-callout
              className="absolute inset-x-5 bottom-[14svh] md:inset-x-auto md:top-1/2 md:bottom-auto md:left-10 md:w-[42vw] md:-translate-y-1/2"
            >
              <p data-text className="label-caps mb-3 text-copper">
                {String(i + 1).padStart(2, "0")} / {String(site.fireCallouts.length).padStart(2, "0")}
              </p>
              <p data-text className="display text-[clamp(3.2rem,9vw,7.5rem)] text-ivory">
                {c.value}
                <sup className="ml-1 align-super font-sans text-sm text-ember">*</sup>
              </p>
              <div className="mt-4 flex items-center gap-4">
                <p data-text className="max-w-[16rem] text-lg leading-snug text-ivory/85">
                  {c.label}
                </p>
                <span
                  data-line
                  aria-hidden
                  className="hidden h-px flex-1 origin-left bg-gradient-to-r from-ember via-ember/60 to-transparent md:block"
                >
                  <span className="relative -top-[3px] float-right block size-[7px] rounded-full border border-ember" />
                </span>
              </div>
            </li>
          ))}
        </ul>
        <p className="label-caps absolute right-5 bottom-6 text-[0.6rem] text-ash md:right-10">
          * Figures are illustrative
        </p>
      </div>
    </section>
  );
}
