"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { damp } from "maath/easing";
import { SHOTS, TABLE_SHOT_START } from "@/lib/shots";
import { COURSE_COUNT } from "@/lib/layout";
import { clamp, easeInOut, lerp } from "@/lib/utils";
import { rig } from "@/store/rig";
import { useStore } from "@/store/useStore";
import { live, uTime } from "./live";

const v = (a: [number, number, number]) => new THREE.Vector3(...a);

/**
 * Reads the scroll-written `rig.shotTarget`, damps it, and eases the camera
 * between neighbouring keyframes. Also derives per-frame scene levels
 * (fire, room light, active course, DOF focus) into `live`.
 */
export function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const shots = useMemo(() => SHOTS.map((s) => ({ ...s, p: v(s.pos), t: v(s.target) })), []);
  const tmp = useMemo(
    () => ({ pos: new THREE.Vector3(), target: new THREE.Vector3(), look: new THREE.Vector3(), shift: { x: 0, y: 0 } }),
    [],
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    uTime.value = t;
    rig.time = t;
    const reduced = rig.reduced;

    // 1. damp the keyframe index (slow, cinematic). Reduced motion → near cut.
    const lambda = reduced ? 9 : 2.1;
    rig.shot = THREE.MathUtils.damp(rig.shot, rig.shotTarget, lambda, Math.min(dt, 0.1));
    const s = clamp(rig.shot, 0, shots.length - 1);
    const i0 = Math.floor(s);
    const i1 = Math.min(i0 + 1, shots.length - 1);
    const k = easeInOut(s - i0);
    const a = shots[i0];
    const b = shots[i1];

    tmp.pos.lerpVectors(a.p, b.p, k);
    tmp.target.lerpVectors(a.t, b.t, k);

    // 2. hand-held breathing + pointer parallax
    if (!reduced) {
      tmp.pos.x += Math.sin(t * 0.31) * 0.025 + rig.pointer.x * 0.08;
      tmp.pos.y += Math.sin(t * 0.43 + 1.2) * 0.018 + rig.pointer.y * 0.05;
    }
    camera.position.copy(tmp.pos);
    tmp.look.copy(tmp.target);
    camera.lookAt(tmp.look);

    // 3. lens: fov + horizontal frame shift (copy left, subject right on wide screens)
    const wide = size.width / size.height > 1.15;
    const fov = lerp(a.fov, b.fov, k) * (wide ? 1 : 1.32);
    const shiftX = wide ? lerp(a.shift, b.shift, k) : 0;
    const shiftY = wide ? 0 : 0.14;
    damp(tmp.shift, "x", shiftX, 0.6, dt);
    damp(tmp.shift, "y", shiftY, 0.6, dt);
    camera.fov = fov;
    const w = size.width;
    const h = size.height;
    camera.setViewOffset(w, h, -tmp.shift.x * w, tmp.shift.y * h, w, h);
    camera.updateProjectionMatrix();

    // 4. derived scene levels
    const ignite = rig.ignite;
    live.fire = ignite * lerp(a.fire, b.fire, k);
    live.room = lerp(a.room, b.room, k) * (0.3 + ignite * 0.7);
    live.course = clamp(s - TABLE_SHOT_START, 0, COURSE_COUNT - 1);
    live.flicker = 1;
    live.focus.copy(tmp.target);

    const course = Math.round(live.course);
    const st = useStore.getState();
    if (st.activeCourse !== course) st.set({ activeCourse: course });
  }, -1);

  return null;
}
