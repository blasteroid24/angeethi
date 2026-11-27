"use client";

import { Fragment, useEffect, useRef, type ElementType } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { rig } from "@/store/rig";
import { cn } from "@/lib/utils";

interface SplitTextProps {
  text: string;
  as?: ElementType;
  className?: string;
  /** "lines": words on the same line rise together. "words": one after another. */
  mode?: "lines" | "words";
  /** Manual control. Leave undefined to reveal on scroll. */
  play?: boolean;
  delay?: number;
  stagger?: number;
  start?: string;
  id?: string;
}

/**
 * Custom splitter (no paid plugins). Words are wrapped in overflow masks at
 * render time; on the client we group them into visual lines by offsetTop
 * and rise each line from behind its mask.
 */
export function SplitText({
  text,
  as: Tag = "p",
  className,
  mode = "lines",
  play,
  delay = 0,
  stagger = 0.12,
  start = "top 85%",
  id,
}: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const words = text.split(/\s+/).filter(Boolean);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const items = Array.from(el.querySelectorAll<HTMLElement>(".split-word"));
      const tops = items.map((w) => (w.parentElement as HTMLElement).offsetTop);
      const lines = [...new Set(tops)].sort((a, b) => a - b);
      const lineOf = tops.map((t) => lines.indexOf(t));
      const t = gsap.timeline({ paused: true, delay });
      if (rig.reduced) {
        gsap.set(items, { opacity: 0 });
        t.to(items, { opacity: 1, duration: 0.9, stagger: 0.015, ease: "none" });
      } else {
        gsap.set(items, { yPercent: 118, rotate: 3 });
        t.to(items, {
          yPercent: 0,
          rotate: 0,
          duration: 1.6,
          ease: "expo.out",
          stagger: (i) => lineOf[i] * stagger + (mode === "words" ? i * 0.045 : i * 0.012),
        });
      }
      tl.current = t;
      if (play === undefined) {
        ScrollTrigger.create({ trigger: el, start, once: true, onEnter: () => t.play() });
      }
    },
    { scope: ref },
  );

  useEffect(() => {
    if (play) tl.current?.play();
  }, [play]);

  return (
    <Tag ref={ref} id={id} className={cn(className)}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="split-mask">
            <span className="split-word">{w}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}

/** Simple fade-up for blocks of copy. */
export function FadeIn({
  children,
  className,
  delay = 0,
  as: Tag = "div",
  y = 24,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: ElementType;
  y?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      gsap.set(el, { autoAlpha: 0, y: rig.reduced ? 0 : y });
      ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        once: true,
        onEnter: () => gsap.to(el, { autoAlpha: 1, y: 0, duration: 1.4, delay, ease: "power3.out" }),
      });
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
