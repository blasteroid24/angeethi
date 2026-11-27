"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { rig } from "@/store/rig";
import { cn } from "@/lib/utils";

/** A pill that leans toward the pointer; the label leans further. */
export function MagneticButton({
  children,
  className,
  href,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  href: string;
  onClick?: (e: React.MouseEvent) => void;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const inner = label.current;
    if (!el || !inner || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.8, ease: "power4.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.8, ease: "power4.out" });
    const ixTo = gsap.quickTo(inner, "x", { duration: 0.8, ease: "power3.out" });
    const iyTo = gsap.quickTo(inner, "y", { duration: 0.8, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      if (rig.reduced) return;
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      xTo(x * 0.35);
      yTo(y * 0.35);
      ixTo(x * 0.18);
      iyTo(y * 0.18);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
      ixTo(0);
      iyTo(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <a
      ref={ref}
      href={href}
      onClick={onClick}
      className={cn(
        "group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-ember px-10 py-5 text-charcoal shadow-[0_0_60px_rgba(255,106,43,0.35)]",
        className,
      )}
    >
      <span
        aria-hidden
        className="absolute inset-0 translate-y-full rounded-full bg-ivory transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
      />
      <span ref={label} className="label-caps relative text-[0.8rem]">
        {children}
      </span>
    </a>
  );
}
