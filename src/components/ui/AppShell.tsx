"use client";

import dynamic from "next/dynamic";
import Lenis from "lenis";
import { useRef } from "react";
import { site } from "@/data/site";
import { useEnvironment } from "@/hooks/useEnvironment";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { setLenis } from "@/lib/scroll";
import { SECTION_SHOTS } from "@/lib/shots";
import { rig } from "@/store/rig";
import { useStore } from "@/store/useStore";
import { Cursor } from "./Cursor";
import { Grain } from "./Grain";
import { Loader } from "./Loader";
import { Nav } from "./Nav";
import { StaticBackdrop } from "./StaticBackdrop";
import { Toast } from "./Toast";
import { Hero } from "@/sections/Hero";
import { Statement } from "@/sections/Statement";
import { FireSection } from "@/sections/FireSection";
import { TableTrack } from "@/sections/TableTrack";
import { Doneness } from "@/sections/Doneness";
import { TastingMenu } from "@/sections/TastingMenu";
import { TablePicker } from "@/sections/TablePicker";
import { Room } from "@/sections/Room";
import { Visit } from "@/sections/Visit";
import { Finale } from "@/sections/Finale";
import { WebGLBoundary } from "./WebGLBoundary";

const Experience = dynamic(() => import("@/components/three/Experience"), { ssr: false });

/** Lenis ↔ GSAP ticker sync. Skipped entirely for reduced motion. */
function useSmoothScroll(reduced: boolean) {
  useGSAP(
    () => {
      if (reduced) return;
      const lenis = new Lenis({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.9 });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      if (!useStore.getState().loaderDone) lenis.stop();
      return () => {
        gsap.ticker.remove(raf);
        lenis.destroy();
        setLenis(null);
      };
    },
    { dependencies: [reduced] },
  );
}

/**
 * Scroll → camera director. Each section maps its progress onto a range of
 * camera keyframes and names itself in the nav. Writes go to `rig` only.
 */
function useDirector(deps: unknown[]) {
  useGSAP(
    () => {
      Object.entries(SECTION_SHOTS).forEach(([id, [from, to]]) => {
        const el = document.getElementById(id);
        if (!el) return;
        const label = site.nav.find((n) => n.id === id)?.label ?? "";
        ScrollTrigger.create({
          trigger: el,
          start: id === "hero" ? "top top" : "top 65%",
          end: "bottom 65%",
          onUpdate: (self) => {
            // the table writes its own camera (pinned track / per-card list)
            if (id === "the-table" || !self.isActive) return;
            rig.shotTarget = from + (to - from) * self.progress;
          },
          onToggle: (self) => {
            if (self.isActive) useStore.getState().set({ activeSection: label });
          },
        });
      });
      ScrollTrigger.refresh();
    },
    { dependencies: deps, revertOnUpdate: true },
  );
}

/** Ignition: one spark falls, coals catch, flames bloom. */
function useIgnition() {
  const loaderDone = useStore((s) => s.loaderDone);
  useGSAP(
    () => {
      if (!loaderDone) return;
      if (rig.reduced) {
        gsap.to(rig, { ignite: 1, duration: 0.8, ease: "power1.out" });
        return;
      }
      gsap
        .timeline()
        .to(rig, { spark: 1, duration: 1.3, ease: "power1.in" }, 0.2)
        .set(rig, { spark: 0 })
        .to(rig, { ignite: 1, duration: 3.2, ease: "expo.out" }, 1.45);
    },
    { dependencies: [loaderDone] },
  );
}

export default function AppShell() {
  useEnvironment();
  const root = useRef<HTMLDivElement>(null);
  const webgl = useStore((s) => s.webgl);
  const mount3d = useStore((s) => s.mount3d);
  const reduced = useStore((s) => s.reducedMotion);
  const compact = useStore((s) => s.compact);

  useSmoothScroll(reduced);
  useDirector([webgl, reduced, compact]);
  useIgnition();

  return (
    <div ref={root} className="relative">
      {webgl === true && mount3d && (
        <WebGLBoundary>
          <Experience eventSource={root} />
        </WebGLBoundary>
      )}
      {webgl === false && <StaticBackdrop />}
      {webgl === false && (
        <p role="note" className="label-caps fixed right-4 bottom-4 z-40 rounded-full bg-charcoal/90 px-4 py-2 text-[0.55rem] text-ash">
          3D view unavailable — showing the essentials
        </p>
      )}
      <Nav />
      <main id="content" className="relative z-10">
        <Hero />
        <Statement />
        <FireSection />
        <TableTrack />
        <Doneness />
        <TastingMenu />
        <TablePicker />
        <Room />
        <Visit />
        <Finale />
      </main>
      <Toast />
      <Grain />
      <Cursor />
      <Loader />
    </div>
  );
}
