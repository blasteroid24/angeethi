import { create } from "zustand";

export type QualityTier = "high" | "medium" | "low";

interface UIState {
  /** WebGL availability: null = not yet probed. */
  webgl: boolean | null;
  /** WebGL is CPU-emulated (SwiftShader, llvmpipe…): render the leanest scene. */
  softwareGL: boolean;
  /** 3D scene mount is deferred until the browser is idle after hydration. */
  mount3d: boolean;
  sceneReady: boolean;
  loaderDone: boolean;
  quality: QualityTier;
  reducedMotion: boolean;
  /** Mobile/narrow layout (< 768px). */
  compact: boolean;
  activeSection: string;
  activeCourse: number;
  hoveredTable: string | null;
  selectedTable: string | null;
  toast: { id: number; title: string; body: string } | null;
  set: (partial: Partial<Omit<UIState, "set">>) => void;
}

/**
 * Reactive UI state. Only discrete changes live here (section label,
 * selected table, tier…). Continuous scroll values live in `rig`.
 */
export const useStore = create<UIState>((set) => ({
  webgl: null,
  softwareGL: false,
  mount3d: false,
  sceneReady: false,
  loaderDone: false,
  quality: "medium",
  reducedMotion: false,
  compact: false,
  activeSection: "Fire",
  activeCourse: 0,
  hoveredTable: null,
  selectedTable: null,
  toast: null,
  set: (partial) => set(partial),
}));
