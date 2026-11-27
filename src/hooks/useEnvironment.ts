"use client";

import { useEffect } from "react";
import { rig } from "@/store/rig";
import { useStore, type QualityTier } from "@/store/useStore";

function probeWebGL(): { ok: boolean; software: boolean } {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return { ok: false, software: false };
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    const software = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return { ok: true, software };
  } catch {
    return { ok: false, software: false };
  }
}

/** Initial tier from device hints; the in-canvas PerformanceMonitor refines it. */
function guessTier(): QualityTier {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 500;
  if (cores <= 4 || mem <= 3) return "low";
  if (coarse || small) return "medium";
  if (cores >= 8 && mem >= 8) return "high";
  return "medium";
}

/** Probes capabilities + preferences once and keeps them in sync. */
export function useEnvironment() {
  useEffect(() => {
    const set = useStore.getState().set;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compact = window.matchMedia("(max-width: 767px)");
    const params = new URLSearchParams(window.location.search);
    const forced = params.get("quality") as QualityTier | null;
    const probe = params.has("nowebgl") ? { ok: false, software: false } : probeWebGL();
    const webgl = probe.ok;
    const apply = () => {
      rig.reduced = reduced.matches;
      set({ reducedMotion: reduced.matches, compact: compact.matches });
    };
    set({
      webgl,
      softwareGL: probe.software,
      quality:
        forced && ["high", "medium", "low"].includes(forced)
          ? forced
          : probe.software
            ? "low"
            : guessTier(),
    });
    // Mount the 3D scene only once the main thread is idle after hydration,
    // so WebGL setup never competes with first paint / interactivity.
    const ric =
      window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200) as unknown as number);
    const cic = window.cancelIdleCallback ?? window.clearTimeout;
    const idle = webgl ? ric(() => set({ mount3d: true }), { timeout: 1200 }) : 0;
    apply();
    reduced.addEventListener("change", apply);
    compact.addEventListener("change", apply);
    return () => {
      if (idle) cic(idle);
      reduced.removeEventListener("change", apply);
      compact.removeEventListener("change", apply);
    };
  }, []);
}
