"use client";

import { useRef, useState } from "react";
import { formatPrice, site } from "@/data/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { FadeIn, SplitText } from "@/components/ui/SplitText";

type Pairing = "none" | "wine" | "mocktail";

export function TastingMenu() {
  const ref = useRef<HTMLElement>(null);
  const [pairing, setPairing] = useState<Pairing>("wine");
  const t = site.tasting;
  const extra = pairing === "wine" ? t.winePairing : pairing === "mocktail" ? t.mocktailPairing : 0;

  useGSAP(
    () => {
      gsap.fromTo(
        "[data-spine]",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: "[data-timeline]", start: "top 70%", end: "bottom 60%", scrub: true },
        },
      );
      gsap.utils.toArray<HTMLElement>("[data-step]").forEach((el) => {
        gsap.fromTo(
          el,
          { autoAlpha: 0.12 },
          {
            autoAlpha: 1,
            duration: 1,
            scrollTrigger: { trigger: el, start: "top 70%", toggleActions: "play none none reverse" },
          },
        );
      });
    },
    { scope: ref },
  );

  const options: { id: Pairing; label: string; price: number }[] = [
    { id: "wine", label: "Wine pairing", price: t.winePairing },
    { id: "mocktail", label: "Mocktail pairing", price: t.mocktailPairing },
    { id: "none", label: "No pairing", price: 0 },
  ];

  return (
    <section id="tasting" ref={ref} aria-labelledby="tasting-title" className="relative px-5 py-[22svh] md:px-10">
      <div className="ml-auto max-w-2xl rounded-[2rem] bg-[linear-gradient(90deg,rgba(12,10,9,0)_0%,rgba(12,10,9,0.82)_18%,rgba(12,10,9,0.9)_100%)] py-10 md:pl-20">
        <p className="label-caps text-copper">05 — The Tasting Menu</p>
        <SplitText
          as="h2"
          id="tasting-title"
          text={t.title}
          className="display mt-4 text-[clamp(2.8rem,7vw,6rem)] text-ivory"
        />
        <FadeIn className="mt-6 max-w-md text-ash">
          <p className="leading-relaxed">{t.note}</p>
        </FadeIn>

        <FadeIn className="mt-10 flex flex-wrap items-end justify-between gap-6 border-y border-ivory/10 py-6">
          <div>
            <p className="label-caps text-[0.6rem] text-ash">Per guest</p>
            <p className="mt-1 font-display text-4xl text-ivory tabular-nums" aria-live="polite">
              {formatPrice(t.pricePerHead + extra)}
            </p>
            <p className="mt-1 text-sm text-ash">
              {formatPrice(t.pricePerHead)} menu{extra ? ` + ${formatPrice(extra)} pairing` : ""}
            </p>
          </div>
          <fieldset>
            <legend className="label-caps mb-3 text-[0.6rem] text-ash">Pairing</legend>
            <div className="flex flex-wrap gap-1 rounded-full border border-ivory/15 p-1">
              {options.map((o) => (
                <label
                  key={o.id}
                  className={cn(
                    "label-caps cursor-pointer rounded-full px-4 py-2.5 text-[0.62rem] transition-colors duration-500 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ember",
                    pairing === o.id ? "bg-ember text-charcoal" : "text-ivory/70 hover:text-ivory",
                  )}
                >
                  <input
                    type="radio"
                    name="pairing"
                    value={o.id}
                    checked={pairing === o.id}
                    onChange={() => setPairing(o.id)}
                    className="sr-only"
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </fieldset>
        </FadeIn>

        <ol data-timeline className="relative mt-12 pl-10">
          <span aria-hidden className="absolute top-2 bottom-2 left-[7px] w-px bg-ivory/10" />
          <span data-spine aria-hidden className="absolute top-2 bottom-2 left-[7px] w-px origin-top bg-gradient-to-b from-ember to-copper" />
          {t.courses.map((c, i) => (
            <li key={c.name} data-step className="relative pb-10 last:pb-0">
              <span
                aria-hidden
                className="absolute top-2 -left-10 size-[15px] rounded-full border border-ember bg-charcoal shadow-[0_0_14px_rgba(255,106,43,0.6)]"
              >
                <span className="absolute inset-[4px] rounded-full bg-ember" />
              </span>
              <p className="label-caps text-[0.6rem] text-copper">Course {i + 1}</p>
              <h3 className="mt-1 font-display text-3xl text-ivory">{c.name}</h3>
              <p className="mt-2 text-ivory/70">{c.note}</p>
              {pairing !== "none" && (
                <p className="mt-2 text-sm text-ember-soft/90">
                  <span className="label-caps mr-2 text-[0.55rem] text-ash">Paired with</span>
                  {pairing === "wine" ? c.wine : c.mocktail}
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
