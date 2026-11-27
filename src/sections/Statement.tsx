"use client";

import { useRef } from "react";
import { site } from "@/data/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { rig } from "@/store/rig";

/** "Fire is the first ingredient" — words ignite one by one with the scroll. */
export function Statement() {
  const ref = useRef<HTMLElement>(null);
  const words = site.statement.split(" ");

  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>("[data-word]");
      gsap.set(items, { opacity: 0.5 });
      gsap.to(items, {
        opacity: 1,
        stagger: 0.12,
        ease: "none",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 65%",
          end: "bottom 75%",
          scrub: rig.reduced ? true : 1.2,
        },
      });
    },
    { scope: ref },
  );

  return (
    <section id="statement" ref={ref} aria-labelledby="statement-title" className="relative h-[170svh] px-5 md:px-10">
      <div className="sticky top-0 flex h-svh max-w-4xl flex-col justify-center">
        <p className="label-caps mb-8 text-copper">01 — The first ingredient</p>
        <h2 id="statement-title" className="display text-[clamp(2.2rem,6.2vw,5.4rem)] leading-[1.02] text-ivory">
          {words.map((w, i) => (
            <span key={i} data-word className={i < 4 ? "text-ember-soft" : undefined}>
              {w}
              {i < words.length - 1 ? " " : ""}
            </span>
          ))}
        </h2>
      </div>
    </section>
  );
}
