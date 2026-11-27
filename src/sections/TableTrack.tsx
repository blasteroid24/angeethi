"use client";

import { useRef } from "react";
import { formatPrice, site, type Course } from "@/data/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { TABLE_SHOT_START } from "@/lib/shots";
import { rig } from "@/store/rig";
import { useStore } from "@/store/useStore";
import { VegMark } from "@/components/ui/VegMark";
import { cn } from "@/lib/utils";

const N = site.courses.length;

function CourseCard({ course, index, className }: { course: Course; index: number; className?: string }) {
  return (
    <div className={cn("max-w-md", className)}>
      <div className="flex items-center gap-3">
        <span className="label-caps text-copper">
          {String(index + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
        </span>
        <span aria-hidden className="h-px w-10 bg-copper/50" />
        <VegMark veg={course.veg} />
      </div>
      <h3 className="display mt-5 text-[clamp(2.3rem,5.4vw,4.6rem)] text-ivory">{course.name}</h3>
      <p className="mt-5 max-w-sm text-lg leading-relaxed text-ivory/75">{course.description}</p>
      <p className="mt-6 font-display text-2xl text-ember-soft">
        <span className="sr-only">Price: </span>
        {formatPrice(course.price)}
      </p>
    </div>
  );
}

function SectionHeader({ className }: { className?: string }) {
  return (
    <div className={className}>
      <p className="label-caps text-copper">03 — The Table</p>
      <h2 id="table-title" className="mt-3 font-display text-2xl text-ivory/90 md:text-3xl">
        Eight courses. <em className="text-ember-soft">One long table.</em>
      </h2>
    </div>
  );
}

/** Pinned, horizontal tracking shot (desktop, motion allowed). */
function Track() {
  const section = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const active = useStore((s) => s.activeCourse);

  useGSAP(
    () => {
      const tween = gsap.to(strip.current, {
        x: () => -(N - 1) * window.innerWidth,
        ease: "none",
        scrollTrigger: {
          trigger: pin.current,
          pin: true,
          start: "top top",
          end: () => `+=${(N - 1) * window.innerHeight * 0.95}`,
          scrub: 1,
          refreshPriority: 1,
          invalidateOnRefresh: true,
          snap: { snapTo: 1 / (N - 1), duration: { min: 0.5, max: 1.4 }, delay: 0.15, ease: "power2.inOut" },
          onUpdate: (self) => {
            if (self.isActive) rig.shotTarget = TABLE_SHOT_START + self.progress * (N - 1);
          },
        },
      });
      // each card's copy dims while it is off-centre
      gsap.utils.toArray<HTMLElement>("[data-card]").forEach((card) => {
        gsap.fromTo(
          card,
          { autoAlpha: 0.15 },
          {
            autoAlpha: 1,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              containerAnimation: tween,
              start: "left 70%",
              end: "left 20%",
              scrub: true,
            },
          },
        );
      });
      return () => ScrollTrigger.refresh();
    },
    { scope: section },
  );

  return (
    <section id="the-table" ref={section} aria-labelledby="table-title" className="relative">
      <div ref={pin} className="relative h-svh overflow-hidden">
        <SectionHeader className="absolute top-[calc(var(--nav-h)+2.5rem)] left-10 z-10" />
        <div ref={strip} className="flex h-full will-change-transform" style={{ width: `${N * 100}vw` }}>
          {site.courses.map((c, i) => (
            <article key={c.id} className="flex h-full w-screen shrink-0 items-center px-10 lg:px-16" aria-label={c.name}>
              <div
                data-card
                className="rounded-3xl bg-[radial-gradient(closest-side,rgba(12,10,9,0.65),rgba(12,10,9,0))] p-10 pl-0"
              >
                <CourseCard course={c} index={i} />
              </div>
            </article>
          ))}
        </div>
        <ol aria-label="Course progress" className="absolute bottom-10 left-10 flex gap-2">
          {site.courses.map((c, i) => (
            <li key={c.id} className="flex flex-col gap-2">
              <span
                className={cn(
                  "block h-px w-10 transition-all duration-700 lg:w-14",
                  i === active ? "bg-ember shadow-[0_0_8px_rgba(255,106,43,0.9)]" : i < active ? "bg-ivory/50" : "bg-ivory/15",
                )}
              />
              <span className={cn("label-caps text-[0.55rem] transition-colors duration-700", i === active ? "text-ivory" : "text-ash")}>
                {String(i + 1).padStart(2, "0")}
                <span className="sr-only">: {c.name}{i === active ? " (current)" : ""}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Vertical stack: mobile, reduced motion and no-WebGL fallback. */
function List() {
  const section = useRef<HTMLElement>(null);
  const webgl = useStore((s) => s.webgl);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-course]").forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 60%",
          end: "bottom 60%",
          onToggle: (self) => {
            if (self.isActive) rig.shotTarget = TABLE_SHOT_START + i;
          },
        });
        const inner = el.querySelector("[data-inner]");
        gsap.fromTo(
          inner,
          { autoAlpha: 0, y: rig.reduced ? 0 : 40 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 75%", toggleActions: "play none none reverse" },
          },
        );
      });
    },
    { scope: section },
  );

  return (
    <section id="the-table" ref={section} aria-labelledby="table-title" className="relative px-5 md:px-10">
      <SectionHeader className="pt-[18svh]" />
      <ol className="mt-6">
        {site.courses.map((c, i) => (
          <li
            key={c.id}
            data-course
            className={cn("flex flex-col", webgl === false ? "py-10" : "min-h-[92svh] justify-end pb-[9svh]")}
          >
            <div
              data-inner
              className="rounded-3xl bg-gradient-to-t from-charcoal via-charcoal/85 to-charcoal/0 pt-16 pb-2"
            >
              <CourseCard course={c} index={i} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function TableTrack() {
  const webgl = useStore((s) => s.webgl);
  const reduced = useStore((s) => s.reducedMotion);
  const compact = useStore((s) => s.compact);
  const track = webgl === true && !reduced && !compact;
  return track ? <Track key="track" /> : <List key="list" />;
}
