"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { coalFragment, coalVertex } from "@/shaders/surfaces";
import { mulberry32 } from "@/lib/utils";
import { useStore } from "@/store/useStore";
import { rig } from "@/store/rig";
import { live, uTime } from "./live";
import { materials } from "./materials";
import { ContactShadow, Embers, Flames, GlowDisc, Smoke } from "./Fire";
import { Skewer } from "./Skewer";

/** Organic multi-sine flicker. Reduced motion → gentler amplitude. */
export const flicker = (t: number, seed = 0) => {
  const amp = rig.reduced ? 0.35 : 1;
  return (
    1 +
    amp *
      (0.09 * Math.sin(t * 7.3 + seed) +
        0.06 * Math.sin(t * 13.1 + seed * 2.1) +
        0.04 * Math.sin(t * 23.7 + seed * 3.7) +
        0.05 * Math.sin(t * 2.1 + seed * 0.7))
  );
};

const lathe = (pts: [number, number][], segments = 40) =>
  new THREE.LatheGeometry(
    pts.map(([x, y]) => new THREE.Vector2(x, y)),
    segments,
  );

/* ───────────────────────────── Coals ───────────────────────────── */

function Coals({ count, radius, y, level }: { count: number; radius: number; y: number; level: () => number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: coalVertex,
        fragmentShader: coalFragment,
        uniforms: { uTime, uHeat: { value: 0 } },
      }),
    [],
  );
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const setRef = (mesh: THREE.InstancedMesh | null) => {
    ref.current = mesh;
    if (!mesh) return;
    const rnd = mulberry32(count);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    for (let i = 0; i < count; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * radius;
      const h = (1 - r / radius) * 0.06 + rnd() * 0.03;
      const s = 0.035 + rnd() * 0.035;
      e.set(rnd() * 3, rnd() * 3, rnd() * 3);
      q.setFromEuler(e);
      m.compose(
        new THREE.Vector3(Math.cos(a) * r, y + h, Math.sin(a) * r),
        q,
        new THREE.Vector3(s * (1 + rnd() * 0.6), s * 0.75, s),
      );
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  useFrame(() => {
    // coals glow before flames appear and keep glowing as flames settle
    material.uniforms.uHeat.value = Math.min(1.2, 0.15 + level() * 1.05);
  });
  return <instancedMesh ref={setRef} args={[geometry, material, count]} />;
}

/* ───────────────────────────── Angeethi ───────────────────────────── */

interface BrazierProps extends Omit<React.ComponentProps<"group">, "children"> {
  level: () => number;
  skewers?: boolean;
  lightIntensity?: number;
  lightSeed?: number;
  shimmerAnchor?: boolean;
  /** Set false when the light is provided elsewhere (deferred stages). */
  light?: boolean;
}

/** Traditional charcoal brazier: lathe bowl on splayed legs, grate, coals, fire. */
export function Brazier({ level, skewers = true, lightIntensity = 4, lightSeed = 0, light: withLight = true, ...props }: BrazierProps) {
  const quality = useStore((s) => s.quality);
  const m = materials();
  const light = useRef<THREE.PointLight>(null);
  const skewerGroup = useRef<THREE.Group>(null);
  const bowl = useMemo(
    () =>
      lathe([
        [0.0, 0.5],
        [0.18, 0.505],
        [0.3, 0.55],
        [0.38, 0.63],
        [0.43, 0.73],
        [0.46, 0.8],
        [0.48, 0.81],
        [0.47, 0.825],
        [0.43, 0.8],
        [0.4, 0.73],
        [0.35, 0.65],
        [0.27, 0.59],
        [0.0, 0.57],
      ]),
    [],
  );
  const counts = {
    high: { coals: 56, embers: 140, smoke: 8, flames: 8 },
    medium: { coals: 40, embers: 80, smoke: 5, flames: 7 },
    low: { coals: 26, embers: 36, smoke: 3, flames: 5 },
  }[quality];

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const l = level();
    if (light.current) light.current.intensity = lightIntensity * l * flicker(t, lightSeed) + 0.4 * l;
    m.ironHot.emissiveIntensity = 0.2 + live.fire * 1.4;
    if (skewerGroup.current) {
      skewerGroup.current.children.forEach((c, i) => {
        c.rotation.x = t * (0.35 + i * 0.07) + i;
      });
    }
  });

  return (
    <group {...props}>
      <mesh geometry={bowl} material={m.iron} />
      {/* hot rim glow */}
      <mesh position-y={0.81} rotation-x={Math.PI / 2} material={m.ironHot}>
        <torusGeometry args={[0.47, 0.012, 6, 48]} />
      </mesh>
      {/* legs */}
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 0.3;
        return (
          <mesh
            key={i}
            material={m.iron}
            position={[Math.cos(a) * 0.3, 0.27, Math.sin(a) * 0.3]}
            rotation={[Math.sin(a) * -0.25, 0, Math.cos(a) * 0.25]}
          >
            <cylinderGeometry args={[0.018, 0.024, 0.58, 6]} />
          </mesh>
        );
      })}
      <mesh position-y={0.12} rotation-x={Math.PI / 2} material={m.iron}>
        <torusGeometry args={[0.36, 0.01, 6, 40]} />
      </mesh>
      {/* handles */}
      {[-1, 1].map((sgn) => (
        <mesh key={sgn} position={[sgn * 0.5, 0.74, 0]} rotation-y={Math.PI / 2} material={m.iron}>
          <torusGeometry args={[0.05, 0.008, 6, 16]} />
        </mesh>
      ))}
      {/* grate */}
      <group position-y={0.79}>
        {[-0.24, -0.12, 0, 0.12, 0.24].map((z) => (
          <mesh key={z} position-z={z} rotation-z={Math.PI / 2} material={m.iron}>
            <cylinderGeometry args={[0.006, 0.006, 0.82 * Math.cos(z * 1.6), 5]} />
          </mesh>
        ))}
      </group>
      <Coals count={counts.coals} radius={0.36} y={0.66} level={level} />
      <GlowDisc size={0.9} position-y={0.8} rotation-x={-Math.PI / 2} level={level} intensity={0.6} />
      <Flames count={counts.flames} position={[0, 0.74, 0]} radius={0.2} width={0.5} height={0.85} level={level} seed={lightSeed + 1} />
      <Embers count={counts.embers} position={[0, 0.85, 0]} spread={0.6} height={2.4} level={level} seed={lightSeed + 2} />
      <Smoke count={counts.smoke} position={[0, 1.55, 0]} size={0.9} rise={2.2} spread={0.4} opacity={0.08} level={level} />
      {skewers && (
        <group ref={skewerGroup} position-y={1.0}>
          <Skewer position-z={-0.16} />
          <Skewer position-z={0} pattern={["paneer", "pepper", "paneer", "onion", "paneer", "pepper", "paneer"]} />
          <Skewer position-z={0.16} />
        </group>
      )}
      {/* skewer rests */}
      {skewers &&
        [-1, 1].map((sgn) => (
          <mesh key={sgn} position={[sgn * 0.47, 0.91, 0]} material={m.iron}>
            <boxGeometry args={[0.02, 0.18, 0.46]} />
          </mesh>
        ))}
      {withLight && <pointLight ref={light} position={[0, 1.7, 0.25]} color="#ff7a30" distance={10} decay={1.8} />}
      <ContactShadow size={2.4} opacity={0.7} position-y={0.005} />
    </group>
  );
}

/* ───────────────────────────── Tandoor ───────────────────────────── */

export function Tandoor({ level, ...props }: { level: () => number } & Omit<React.ComponentProps<"group">, "children">) {
  const quality = useStore((s) => s.quality);
  const m = materials();
  const light = useRef<THREE.PointLight>(null);
  const body = useMemo(
    () =>
      lathe(
        [
          [0.0, 0.0],
          [0.5, 0.0],
          [0.56, 0.25],
          [0.58, 0.55],
          [0.52, 0.85],
          [0.4, 1.06],
          [0.3, 1.12],
          [0.27, 1.11],
          [0.25, 1.04],
          [0.33, 0.85],
          [0.38, 0.5],
          [0.34, 0.2],
          [0.0, 0.18],
        ],
        48,
      ),
    [],
  );
  const inner = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.25, 0.36, 0.85, 32, 1, true);
    return g;
  }, []);
  const innerMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#ff5a1a"),
        side: THREE.BackSide,
        toneMapped: false,
      }),
    [],
  );
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const l = level();
    const f = flicker(t, 4.2);
    innerMat.color.setRGB(1.6 * l * f, 0.42 * l * f, 0.08 * l);
    if (light.current) light.current.intensity = 2.2 * l * f;
  });
  return (
    <group {...props}>
      {/* brick plinth */}
      <mesh position-y={0.15} material={m.clayDark}>
        <boxGeometry args={[1.5, 0.3, 1.5]} />
      </mesh>
      <group position-y={0.3}>
        <mesh geometry={body} material={m.clay} />
        <mesh geometry={inner} material={innerMat} position-y={0.62} />
        <Flames count={quality === "low" ? 3 : 5} position={[0, 0.9, 0]} radius={0.1} width={0.3} height={0.5} level={level} seed={9} />
        <Smoke count={quality === "low" ? 3 : 6} position={[0, 1.3, 0]} size={0.8} rise={2.4} spread={0.25} opacity={0.12} level={level} seed={12} />
        {/* seekh skewers resting in the mouth */}
        {[-0.08, 0.06].map((x, i) => (
          <mesh key={i} material={m.skewer} position={[x, 1.2, 0.05 * i]} rotation={[0.18 * (i ? 1 : -1), 0, x * 2]}>
            <cylinderGeometry args={[0.006, 0.006, 1.1, 5]} />
          </mesh>
        ))}
        <pointLight ref={light} position={[0, 1.5, 0]} color="#ff6a2b" distance={5} decay={2} />
      </group>
      <ContactShadow size={2.6} opacity={0.6} position-y={0.004} />
    </group>
  );
}

/** Level helpers used by fire components. */
export const mainFireLevel = () => live.fire;
