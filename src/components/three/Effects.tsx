"use client";

import { useFrame, useThree } from "@react-three/fiber";
import {
  Bloom,
  DepthOfField,
  EffectComposer,
  Noise,
  SMAA,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction, Effect, ToneMappingMode, type DepthOfFieldEffect } from "postprocessing";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { BRAZIER, COALS_Y, FINISH, TANDOOR } from "@/lib/layout";
import { useStore } from "@/store/useStore";
import { live } from "./live";

/* ─────────────────────── Heat shimmer (custom UV effect) ─────────────────────── */

const shimmerFrag = /* glsl */ `
uniform vec2 uCenters[3];
uniform float uStrengths[3];
uniform float uAspect;
uniform float uTime;
void mainUv(inout vec2 uv) {
  vec2 off = vec2(0.0);
  for (int i = 0; i < 3; i++) {
    vec2 d = uv - uCenters[i];
    d.x *= uAspect;
    // column of hot air rising above the fire
    float above = smoothstep(-0.05, 0.12, d.y);
    float m = exp(-dot(d * vec2(3.2, 1.6), d * vec2(3.2, 1.6)) * 6.0) * above * uStrengths[i];
    off.x += sin(uv.y * 90.0 - uTime * 7.0 + sin(uv.x * 40.0 + uTime)) * m;
    off.y += cos(uv.x * 70.0 + uTime * 5.0) * m * 0.6;
  }
  uv += off * 0.0035;
}
`;

class HeatShimmerEffect extends Effect {
  constructor() {
    super("HeatShimmer", shimmerFrag, {
      uniforms: new Map<string, THREE.Uniform>([
        ["uCenters", new THREE.Uniform([new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()])],
        ["uStrengths", new THREE.Uniform([0, 0, 0])],
        ["uAspect", new THREE.Uniform(1)],
        ["uTime", new THREE.Uniform(0)],
      ]),
    });
  }
}

function HeatShimmer() {
  const effect = useMemo(() => new HeatShimmerEffect(), []);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const sources = useMemo(
    () => [
      new THREE.Vector3(BRAZIER[0], COALS_Y + 0.55, BRAZIER[2]),
      new THREE.Vector3(TANDOOR[0], 1.6, TANDOOR[2]),
      new THREE.Vector3(FINISH[0], 1.25, FINISH[2]),
    ],
    [],
  );
  const p = useMemo(() => new THREE.Vector3(), []);
  useFrame((state) => {
    const centers = effect.uniforms.get("uCenters")!.value as THREE.Vector2[];
    const strengths = effect.uniforms.get("uStrengths")!.value as number[];
    effect.uniforms.get("uTime")!.value = state.clock.elapsedTime;
    effect.uniforms.get("uAspect")!.value = size.width / size.height;
    sources.forEach((src, i) => {
      p.copy(src).project(camera);
      centers[i].set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5);
      const dist = camera.position.distanceTo(src);
      // stronger when close; off when behind the camera
      strengths[i] = p.z < 1 ? Math.min(1, 2.2 / Math.max(dist, 0.5)) * live.fire : 0;
    });
  });
  return <primitive object={effect} dispose={null} />;
}

/* ─────────────────────────────── Composer ─────────────────────────────── */

export function Effects() {
  const quality = useStore((s) => s.quality);
  const softwareGL = useStore((s) => s.softwareGL);
  const dof = useRef<DepthOfFieldEffect>(null);

  useFrame(() => {
    const d = dof.current;
    if (d?.target) d.target.copy(live.focus);
  });

  // CPU-emulated WebGL: every fullscreen pass is a CPU pass. Skip them all.
  if (softwareGL) return null;

  if (quality === "low") {
    return (
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.7} luminanceSmoothing={0.2} levels={5} />
        <ToneMapping mode={ToneMappingMode.AGX} />
        <Vignette offset={0.25} darkness={0.85} />
      </EffectComposer>
    );
  }

  return (
    <EffectComposer multisampling={0}>
      <HeatShimmer />
      {quality === "high" ? <SMAA /> : <></>}
      <DepthOfField
        ref={dof}
        target={[0, 0, 0]}
        worldFocusRange={quality === "high" ? 1.6 : 2.0}
        bokehScale={quality === "high" ? 3.2 : 2.2}
        resolutionScale={quality === "high" ? 0.75 : 0.5}
      />
      <Bloom
        mipmapBlur
        intensity={1.15}
        luminanceThreshold={0.62}
        luminanceSmoothing={0.25}
        radius={0.78}
        levels={quality === "high" ? 7 : 6}
      />
      {/* tone-map first: grain/vignette must operate on LDR values (no negatives into AgX) */}
      <ToneMapping mode={ToneMappingMode.AGX} />
      <Vignette offset={0.22} darkness={0.9} />
      <Noise premultiply opacity={0.35} blendFunction={BlendFunction.SOFT_LIGHT} />
    </EffectComposer>
  );
}
