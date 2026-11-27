"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { flameFragment, flameVertex } from "@/shaders/flame";
import { emberFragment, emberVertex, smokeFragment, smokeVertex } from "@/shaders/particles";
import { glowFragment, glowVertex, shadowFragment } from "@/shaders/surfaces";
import { mulberry32 } from "@/lib/utils";
import { uTime } from "./live";

type Level = () => number;

const quad = (() => {
  let g: THREE.PlaneGeometry | null = null;
  return () => {
    if (!g) {
      g = new THREE.PlaneGeometry(1, 1);
      g.translate(0, 0.5, 0); // base of the quad sits on the origin
    }
    return g;
  };
})();

/* ─────────────────────────── Flames ─────────────────────────── */

interface FlamesProps {
  count?: number;
  radius?: number;
  width?: number;
  height?: number;
  level: Level;
  seed?: number;
  position?: [number, number, number];
}

export function Flames({
  count = 7,
  radius = 0.18,
  width = 0.42,
  height = 0.9,
  level,
  seed = 1,
  position,
}: FlamesProps) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: flameVertex,
        fragmentShader: flameFragment,
        uniforms: { uTime, uIntensity: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const base = useMemo(() => {
    const rnd = mulberry32(seed * 97);
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + rnd();
      const r = i === 0 ? 0 : radius * (0.35 + rnd() * 0.65);
      const center = i === 0 ? 1.15 : 0.55 + rnd() * 0.5;
      return { x: Math.cos(a) * r, z: Math.sin(a) * r, s: center, w: 0.7 + rnd() * 0.5 };
    });
  }, [count, radius, seed]);

  const geometry = useMemo(() => {
    const g = quad().clone();
    const seeds = new Float32Array(count);
    const rnd = mulberry32(seed * 13);
    for (let i = 0; i < count; i++) seeds[i] = rnd();
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 1));
    return g;
  }, [count, seed]);

  const m = useMemo(() => new THREE.Matrix4(), []);
  useFrame(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const l = level();
    material.uniforms.uIntensity.value = Math.min(1, l);
    // scale the tongues with the level, so flames "settle" into embers
    const k = Math.max(0.001, Math.pow(l, 0.7));
    for (let i = 0; i < base.length; i++) {
      const b = base[i];
      m.makeScale(width * b.w * (0.6 + 0.4 * k), height * b.s * k, 1);
      m.setPosition(b.x, 0, b.z);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
    // Never toggle visibility: hidden meshes are skipped by the async
    // precompile and would compile synchronously on ignition instead.
    // At ~0 intensity the fragment shader discards every pixel.
  });

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, count]}
      position={position}
      frustumCulled={false}
      renderOrder={5}
    />
  );
}

/* ─────────────────────────── Embers ─────────────────────────── */

interface EmbersProps {
  count: number;
  spread?: number;
  height?: number;
  size?: number;
  level: Level;
  position?: [number, number, number];
  seed?: number;
}

export function Embers({
  count,
  spread = 0.5,
  height = 2.2,
  size = 22,
  level,
  position,
  seed = 2,
}: EmbersProps) {
  const dpr = useThree((s) => s.viewport.dpr);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 4);
    const rnd = mulberry32(seed * 31);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * spread * 0.4;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = (rnd() - 0.5) * spread * 0.4;
      seeds.set([rnd(), rnd(), rnd(), rnd()], i * 4);
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
    return g;
  }, [count, spread, seed]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: emberVertex,
        fragmentShader: emberFragment,
        uniforms: {
          uTime,
          uHeight: { value: height },
          uSpread: { value: spread },
          uSize: { value: size },
          uPixelRatio: { value: 1 },
          uIntensity: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [height, spread, size],
  );
  useFrame(() => {
    material.uniforms.uIntensity.value = level();
    material.uniforms.uPixelRatio.value = dpr;
  });
  return (
    <points
      geometry={geometry}
      material={material}
      position={position}
      frustumCulled={false}
      renderOrder={6}
    />
  );
}

/* ─────────────────────────── Smoke ─────────────────────────── */

interface SmokeProps {
  count: number;
  size?: number;
  rise?: number;
  spread?: number;
  opacity?: number;
  color?: string;
  position?: [number, number, number];
  level?: Level;
  seed?: number;
}

export function Smoke({
  count,
  size = 0.7,
  rise = 1.8,
  spread = 0.2,
  opacity = 0.14,
  color = "#8a7f76",
  position,
  level,
  seed = 5,
}: SmokeProps) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1);
    const seeds = new Float32Array(count);
    const rnd = mulberry32(seed * 7);
    for (let i = 0; i < count; i++) seeds[i] = rnd();
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 1));
    return g;
  }, [count, seed]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: smokeVertex,
        fragmentShader: smokeFragment,
        uniforms: {
          uTime,
          uRise: { value: rise },
          uOpacity: { value: opacity },
          uColor: { value: new THREE.Color(color) },
        },
        transparent: true,
        depthWrite: false,
      }),
    [rise, opacity, color],
  );
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const rnd = mulberry32(seed * 3);
    const m = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      m.makeScale(size * (0.7 + rnd() * 0.6), size * (0.9 + rnd() * 0.6), 1);
      m.setPosition((rnd() - 0.5) * spread, rnd() * 0.1, (rnd() - 0.5) * spread);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count, size, spread, seed]);
  useFrame(() => {
    if (level) material.uniforms.uOpacity.value = opacity * level();
  });
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, count]}
      position={position}
      frustumCulled={false}
      renderOrder={7}
    />
  );
}

/* ─────────────────────── Fake light pools & shadows ─────────────────────── */

const glowGeo = new THREE.PlaneGeometry(1, 1);

export function GlowDisc({
  size = 1,
  color = "#ff8a3d",
  level,
  intensity = 1,
  ...props
}: {
  size?: number;
  color?: string;
  level?: Level;
  intensity?: number;
} & Omit<React.ComponentProps<"mesh">, "args">) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: glowVertex,
        fragmentShader: glowFragment,
        uniforms: { uColor: { value: new THREE.Color(color) }, uIntensity: { value: intensity } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [color, intensity],
  );
  useFrame(() => {
    if (level) material.uniforms.uIntensity.value = intensity * level();
  });
  return (
    <mesh geometry={glowGeo} material={material} scale={size} renderOrder={2} {...props} />
  );
}

export function ContactShadow({
  size = 1,
  opacity = 0.6,
  ...props
}: { size?: number; opacity?: number } & Omit<React.ComponentProps<"mesh">, "args">) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: glowVertex,
        fragmentShader: shadowFragment,
        uniforms: { uOpacity: { value: opacity } },
        transparent: true,
        depthWrite: false,
      }),
    [opacity],
  );
  return (
    <mesh
      geometry={glowGeo}
      material={material}
      rotation-x={-Math.PI / 2}
      scale={size}
      renderOrder={1}
      {...props}
    />
  );
}
