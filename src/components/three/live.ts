import * as THREE from "three";

/**
 * Per-frame derived scene values, computed once by <CameraRig> (priority -1)
 * and read by every other component in the same frame.
 */
export const live = {
  /** Global fire level (ignition × shot fire). */
  fire: 0,
  /** Room / pendant light level. */
  room: 0,
  /** Continuous course index along the table (0..n-1). */
  course: 0,
  /** Firelight flicker, ~0.75..1.15. */
  flicker: 1,
  focus: new THREE.Vector3(),
};

/** One shared time uniform object for every custom shader. */
export const uTime = { value: 0 };
