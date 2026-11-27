"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { FINISH } from "@/lib/layout";
import { rig } from "@/store/rig";
import { live } from "./live";
import { Brazier, flicker } from "./Hearth";
import { Skewer, type PieceKind } from "./Skewer";

/**
 * A doneness material: albedo is lerped raw → cooked → charred every frame.
 * The baked vertex-colour char mask (see charGeometry) multiplies on top, so
 * edges and peaks darken first; a faint ember glow appears near the end.
 */
interface DonenessMat {
  mat: THREE.MeshStandardMaterial;
  raw: THREE.Color;
  cooked: THREE.Color;
  charred: THREE.Color;
}
function donenessMaterial(raw: string, cooked: string, charred: string): DonenessMat {
  return {
    mat: new THREE.MeshStandardMaterial({
      roughness: 0.55,
      vertexColors: true,
      emissive: new THREE.Color("#ff4a12"),
      emissiveIntensity: 0,
    }),
    raw: new THREE.Color(raw),
    cooked: new THREE.Color(cooked),
    charred: new THREE.Color(charred),
  };
}

function applyDoneness(d: DonenessMat, t: number) {
  if (t < 0.55) d.mat.color.copy(d.raw).lerp(d.cooked, t / 0.55);
  else d.mat.color.copy(d.cooked).lerp(d.charred, (t - 0.55) / 0.45);
  d.mat.roughness = 0.55 - t * 0.2 + (t > 0.8 ? (t - 0.8) * 1.5 : 0);
  d.mat.emissiveIntensity = Math.max(0, t - 0.85) * 0.25;
}

const finishLevel = () => Math.min(1, live.fire * (0.55 + rig.doneness * 0.45));

/** The finishing fire's flickering key light — always mounted (stable light count). */
export function FinishLight() {
  const ref = useRef<THREE.PointLight>(null);
  useFrame((state) => {
    const l = finishLevel();
    if (ref.current) ref.current.intensity = 2.2 * l * flicker(state.clock.elapsedTime, 2.4) + 0.4 * l;
  });
  return (
    <pointLight
      ref={ref}
      position={[FINISH[0], 1.62, FINISH[2] + 0.24]}
      color="#ff7a30"
      distance={10}
      decay={1.8}
    />
  );
}

export function FinishingFire() {
  const done = useRef(0);
  const dm = useMemo(
    () => ({
      meat: donenessMaterial("#c9706a", "#9a4a22", "#0b0604"),
      paneer: donenessMaterial("#efe6d6", "#d99a48", "#160d06"),
      pepper: donenessMaterial("#4f9a2a", "#3a6a1c", "#080a04"),
      onion: donenessMaterial("#e6d2da", "#c08060", "#140c08"),
    }),
    [],
  );
  const mats = useMemo<Partial<Record<PieceKind, THREE.Material>>>(
    () => ({ meat: dm.meat.mat, paneer: dm.paneer.mat, pepper: dm.pepper.mat, onion: dm.onion.mat }),
    [dm],
  );
  const skewer = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    done.current = THREE.MathUtils.damp(done.current, rig.doneness, 4, dt);
    applyDoneness(dm.meat, done.current);
    applyDoneness(dm.paneer, done.current);
    applyDoneness(dm.pepper, done.current);
    applyDoneness(dm.onion, done.current);
    if (skewer.current) {
      skewer.current.rotation.x = done.current * Math.PI * 5 + state.clock.elapsedTime * 0.15;
    }
  });
  return (
    <group position={[FINISH[0], FINISH[1], FINISH[2]]}>
      <Brazier level={finishLevel} skewers={false} light={false} lightSeed={2.4} scale={0.95} />
      <group ref={skewer} position-y={1.02} rotation-y={0}>
        <Skewer
          length={0.95}
          pattern={["meat", "onion", "paneer", "pepper", "meat", "onion", "paneer", "pepper", "meat"]}
          pieceMaterials={mats}
          scale={1.35}
        />
      </group>
    </group>
  );
}
