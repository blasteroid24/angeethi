"use client";

import { useRef } from "react";
import { site } from "@/data/site";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrollToId } from "@/lib/scroll";
import { useStore } from "@/store/useStore";

export function Nav() {
  const bar = useRef<HTMLDivElement>(null);
  const active = useStore((s) => s.activeSection);

  useGSAP(() => {
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
      },
    });
  });

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToId(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <a
        href="#reserve"
        onClick={go("reserve")}
        className="label-caps sr-only bg-ember px-4 py-3 text-charcoal focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        Skip to reservations
      </a>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-charcoal via-charcoal/70 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-ivory/10">
        <div ref={bar} className="h-full origin-left scale-x-0 bg-ember shadow-[0_0_8px_rgba(255,106,43,0.8)]" />
      </div>
      <nav
        aria-label="Primary"
        className="relative flex h-[var(--nav-h)] items-center justify-between px-5 md:px-10"
      >
        <a href="#hero" onClick={go("hero")} className="group flex items-baseline gap-2">
          <span className="font-display text-xl tracking-[0.12em] text-ivory">{site.name}</span>
          <span className="label-caps hidden text-[0.6rem] text-copper sm:inline"> Fire Kitchen</span>
          <span className="sr-only">, back to top</span>
        </a>
        <p className="label-caps hidden text-ash md:block" aria-hidden>
          <span className="mr-3 inline-block h-px w-6 translate-y-[-3px] bg-ember align-middle" />
          {active}
        </p>
        <a
          href="#reserve"
          onClick={go("reserve")}
          className="label-caps rounded-full border border-ember/60 px-4 py-2 text-ivory transition-colors duration-500 hover:bg-ember hover:text-charcoal"
        >
          Reserve
        </a>
      </nav>
    </header>
  );
}
