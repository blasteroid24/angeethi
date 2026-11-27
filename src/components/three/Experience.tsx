"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { BRAZIER, COALS_Y, PLAN, TANDOOR } from "@/lib/layout";
import { rig } from "@/store/rig";
import { useStore, type QualityTier } from "@/store/useStore";
import { CameraRig } from "./CameraRig";
import { Effects } from "./Effects";
import { FloorPlan, PlanLights } from "./FloorPlan";
import { FinishLight, FinishingFire } from "./Finishing";
import { Brazier, Tandoor, mainFireLevel } from "./Hearth";
import { LongTable, Pendants, PlateSpot, Room } from "./Dining";
import { GlowDisc } from "./Fire";
import { Deferred } from "./Deferred";
import { live } from "./live";

const DPR: Record<QualityTier, [number, number]> = {
  high: [1, 2],
  medium: [1, 1.5],
  low: [1, 1],
};
const ORDER: QualityTier[] = ["low", "medium", "high"];

/** The single spark that falls onto the coals during ignition. */
function Spark() {
  const ref = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const from = useMemo(() => new THREE.Vector3(0.55, 2.1, 0.7), []);
  const to = useMemo(() => new THREE.Vector3(BRAZIER[0], COALS_Y + 0.02, BRAZIER[2]), []);
  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    const s = rig.spark;
    // scale to zero rather than hide, so its shaders compile under the loader
    if (!(s > 0 && s < 1)) {
      g.scale.setScalar(0.0001);
      if (light.current) light.current.intensity = 0;
      return;
    }
    // falling arc with a little drift
    g.position.lerpVectors(from, to, s * s);
    g.position.x += Math.sin(s * 9) * 0.05 * (1 - s);
    const f = 0.7 + Math.sin(state.clock.elapsedTime * 40) * 0.3;
    g.scale.setScalar(0.6 + f * 0.4);
    if (light.current) light.current.intensity = 3 * f;
  });
  return (
    <group ref={ref} scale={0.0001}>
      <mesh>
        <sphereGeometry args={[0.012, 8, 6]} />
        <meshBasicMaterial color={[6, 3, 1]} toneMapped={false} />
      </mesh>
      <GlowDisc size={0.35} color="#ffb070" intensity={1} />
      <pointLight ref={light} color="#ff8a3d" distance={2.5} decay={2} />
    </group>
  );
}

function Lights() {
  const ambient = useRef<THREE.AmbientLight>(null);
  useFrame(() => {
    if (ambient.current) ambient.current.intensity = 0.04 + live.room * 0.12 + live.fire * 0.05;
  });
  return (
    <>
      <ambientLight ref={ambient} color="#ffd9b8" />
      {/* cool, faint rim from behind-left for silhouette contrast */}
      <directionalLight position={[-6, 5, -8]} intensity={0.28} color="#6f8fc4" />
      <directionalLight position={[PLAN[0] - 4, 6, PLAN[2] + 6]} intensity={0.4} color="#ffd6a8" />
      <Environment resolution={128} frames={1} environmentIntensity={0.3}>
        <color attach="background" args={["#050403"]} />
        <Lightformer form="rect" intensity={1.2} color="#ff8a3d" position={[0, -1, 3]} scale={[6, 1.2, 1]} />
        <Lightformer form="ring" intensity={1.6} color="#ffb070" position={[2, 4, 2]} scale={2} />
        <Lightformer form="rect" intensity={0.8} color="#7f9cc9" position={[-5, 2, -4]} rotation-y={Math.PI / 3} scale={[4, 2, 1]} />
        <Lightformer form="circle" intensity={1.2} color="#ffd2a0" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={3} />
      </Environment>
    </>
  );
}

const STAGES = 3;

/** Scene is built in stages; each one compiles while the loader still covers the page. */
function Scene({ onStage }: { onStage: () => void }) {
  return (
    <>
      <color attach="background" args={["#0c0a09"]} />
      <fog attach="fog" args={["#0c0a09", 9, 30]} />
      <CameraRig />
      <Lights />
      <Spark />
      <Brazier level={mainFireLevel} position={[BRAZIER[0], BRAZIER[1], BRAZIER[2]]} />
      <Tandoor level={mainFireLevel} position={[TANDOOR[0], TANDOOR[1], TANDOOR[2]]} />
      <Room />
      {/* every light is always mounted: a changing light count recompiles all materials */}
      <PlateSpot />
      <FinishLight />
      <PlanLights />
      {/* staged: hero set first, the rest on later idle callbacks */}
      <Deferred delay={0} onReady={onStage}>
        <LongTable />
        <Pendants />
      </Deferred>
      <Deferred delay={60} onReady={onStage}>
        <FinishingFire />
      </Deferred>
      <Deferred delay={120} onReady={onStage}>
        <FloorPlan />
      </Deferred>
      <Effects />
    </>
  );
}

/**
 * Compiles every material off the critical path (KHR_parallel_shader_compile
 * where available) before the render loop starts, instead of one long
 * blocking compile on the first frame.
 */
function Precompile({ onDone }: { onDone: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    let alive = true;
    gl.compileAsync(scene, camera)
      .catch(() => undefined)
      .then(() => alive && onDone());
    return () => {
      alive = false;
    };
  }, [gl, scene, camera, onDone]);
  return null;
}

/** Marks the scene ready once every stage is compiled and a few frames have run. */
function ReadySignal({ stages }: { stages: React.RefObject<number> }) {
  const frames = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    frames.current++;
    if (frames.current >= 4 && stages.current >= STAGES) {
      done.current = true;
      useStore.getState().set({ sceneReady: true });
    }
  });
  return null;
}

export default function Experience({ eventSource }: { eventSource: React.RefObject<HTMLElement | null> }) {
  const quality = useStore((s) => s.quality);
  const set = useStore((s) => s.set);
  const bounds = useRef({ declines: 0 });
  const [compiled, setCompiled] = useState(false);
  const onCompiled = useMemo(() => () => setCompiled(true), []);
  const stages = useRef(0);
  const onStage = useMemo(() => () => void stages.current++, []);

  useEffect(() => () => set({ sceneReady: false }), [set]);

  const step = (dir: 1 | -1) => {
    const cur = useStore.getState().quality;
    const next = ORDER[Math.min(ORDER.length - 1, Math.max(0, ORDER.indexOf(cur) + dir))];
    if (next !== cur) set({ quality: next });
  };

  return (
    <Canvas
      aria-hidden="true"
      style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100lvh", zIndex: 0 }}
      eventSource={eventSource as React.RefObject<HTMLElement>}
      eventPrefix="client"
      dpr={DPR[quality]}
      frameloop={compiled ? "always" : "never"}
      camera={{ position: [0, 1.4, 7], fov: 34, near: 0.05, far: 80 }}
      gl={{
        antialias: false,
        powerPreference: "high-performance",
        alpha: false,
        stencil: false,
        depth: true,
      }}
      onCreated={({ gl }) => {
        // the post chain tone-maps (AgX); without it, the renderer must
        gl.toneMapping = useStore.getState().softwareGL ? THREE.AgXToneMapping : THREE.NoToneMapping;
        gl.outputColorSpace = THREE.SRGBColorSpace;
      }}
    >
      <PerformanceMonitor
        iterations={6}
        ms={400}
        bounds={(refresh) => (refresh > 90 ? [55, 85] : [44, 57])}
        onDecline={() => {
          bounds.current.declines++;
          step(-1);
        }}
        onIncline={() => {
          // only allow one step back up to avoid tier ping-pong
          if (bounds.current.declines < 2) step(1);
        }}
        flipflops={3}
        onFallback={() => set({ quality: "low" })}
      >
        <Scene onStage={onStage} />
        {compiled ? <ReadySignal stages={stages} /> : <Precompile onDone={onCompiled} />}
      </PerformanceMonitor>
    </Canvas>
  );
}
