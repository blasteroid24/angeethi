/**
 * The "rig" is a plain mutable object — NOT React state.
 * ScrollTrigger callbacks write into it; the R3F scene reads it inside
 * `useFrame` and damps toward the values. Nothing re-renders on scroll.
 */
export const rig = {
  /** Target camera keyframe (float index into SHOTS) written by scroll. */
  shotTarget: 0,
  /** Damped keyframe actually used by the camera. */
  shot: 0,
  /** 0 → 1: the intro ignition (spark → coals → flames). */
  ignite: 0,
  /** 0 → 1: spark travel progress during ignition. */
  spark: 0,
  /** 0 → 1: raw → charred for the doneness skewer. */
  doneness: 0,
  /** Normalised pointer, -1..1, for subtle camera parallax. */
  pointer: { x: 0, y: 0 },
  /** Set when user prefers reduced motion. */
  reduced: false,
  /** Elapsed time mirror for non-R3F consumers. */
  time: 0,
};

export type Rig = typeof rig;
