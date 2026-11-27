"use client";

import { useRef } from "react";
import { site } from "@/data/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrollToId } from "@/lib/scroll";
import { useStore } from "@/store/useStore";
import { SplitText } from "@/components/ui/SplitText";

export function Hero() {
  const loaderDone = useStore((s) => s.loaderDone);
  const content = useRef<HTMLDivElement>(null);
  const extras = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!extras.current) return;
      gsap.set(extras.current.children, { autoAlpha: 0, y: 16 });
    },
    { scope: section },
  );

  useGSAP(
    () => {
      if (!loaderDone || !extras.current) return;
      gsap.to(extras.current.children, { autoAlpha: 1, y: 0, duration: 1.6, stagger: 0.18, delay: 2.6, ease: "power3.out" });
      // headline drifts and dims as the camera pushes into the fire
      gsap.to(content.current, {
        yPercent: -18,
        autoAlpha: 0,
        ease: "none",
        scrollTrigger: { trigger: section.current, start: "top top", end: "60% top", scrub: true },
      });
    },
    { dependencies: [loaderDone], scope: section },
  );

  return (
    <section id="hero" ref={section} aria-labelledby="hero-title" className="relative h-[160svh]">
      <div className="sticky top-0 flex h-svh flex-col justify-end px-5 pb-[12svh] md:justify-center md:px-10 md:pb-0">
        <div ref={content} className="max-w-5xl">
          <div ref={extras}>
            <p className="label-caps mb-6 text-copper">Live-fire Indian kitchen · {site.contact.locality}</p>
          </div>
          <SplitText
            as="h1"
            id="hero-title"
            text={site.name}
            play={loaderDone}
            delay={1.6}
            className="display text-[clamp(3.6rem,15vw,12.5rem)] tracking-[0.04em] text-ivory"
          />
          <SplitText
            as="p"
            text={site.tagline}
            mode="words"
            play={loaderDone}
            delay={2.1}
            stagger={0.15}
            className="mt-4 max-w-xl font-display text-[clamp(1.35rem,3.4vw,2.3rem)] leading-tight text-ivory/85 italic"
          />
          <div className="mt-10">
            <HeroLinks />
          </div>
        </div>
        <ScrollHint show={loaderDone} />
      </div>
    </section>
  );
}

function HeroLinks() {
  const loaderDone = useStore((s) => s.loaderDone);
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (!ref.current) return;
      if (!loaderDone) {
        gsap.set(ref.current, { autoAlpha: 0, y: 16 });
        return;
      }
      gsap.to(ref.current, { autoAlpha: 1, y: 0, duration: 1.6, delay: 3.1 });
    },
    { dependencies: [loaderDone] },
  );
  return (
    <div ref={ref} className="flex flex-wrap items-center gap-6">
      <a
        href="#reserve"
        onClick={(e) => {
          e.preventDefault();
          scrollToId("reserve");
        }}
        className="label-caps group inline-flex items-center gap-3 rounded-full bg-ember px-6 py-3.5 text-charcoal transition-colors duration-500 hover:bg-ivory"
      >
        Reserve a table
        <span aria-hidden className="transition-transform duration-500 group-hover:translate-x-1">→</span>
      </a>
      <p className="label-caps text-ash">{site.hoursSummary}</p>
    </div>
  );
}

function ScrollHint({ show }: { show: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (!ref.current) return;
      gsap.set(ref.current, { autoAlpha: 0 });
      if (!show) return;
      gsap.to(ref.current, { autoAlpha: 1, duration: 1.4, delay: 3.6 });
      gsap.fromTo(
        ref.current.querySelector("[data-line]"),
        { scaleY: 0, transformOrigin: "top" },
        { scaleY: 1, duration: 1.8, repeat: -1, ease: "power2.inOut", yoyo: true },
      );
    },
    { dependencies: [show] },
  );
  return (
    <div ref={ref} aria-hidden className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3">
      <span className="label-caps text-[0.6rem] text-ash">Scroll</span>
      <span data-line className="block h-10 w-px bg-gradient-to-b from-ember to-transparent" />
    </div>
  );
}
