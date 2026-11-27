"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { site } from "@/data/site";
import {
  COURSE_COUNT,
  PENDANTS_X,
  PLATE_Z,
  TABLE_X0,
  TABLE_X1,
  TABLE_Y,
  plateX,
} from "@/lib/layout";
import { floorTexture, linenTexture, plasterTexture, woodTexture } from "@/lib/textures";
import { mulberry32 } from "@/lib/utils";
import { useStore } from "@/store/useStore";
import { live } from "./live";
import { materials } from "./materials";
import { ContactShadow, Flames, GlowDisc } from "./Fire";
import { Dish, PlaceSetting, Turntable } from "./Dishes";
import { flicker } from "./Hearth";

const roomLevel = () => live.room;

/* ───────────────────────────── Long table ───────────────────────────── */

export function LongTable() {
  const m = materials();
  const length = TABLE_X1 - TABLE_X0;
  const cx = (TABLE_X0 + TABLE_X1) / 2;
  const woodMat = useMemo(() => {
    const t = woodTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(length / 4, 1);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.62, color: "#d9b79a" });
  }, [length]);
  const linenMat = useMemo(() => {
    const t = linenTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(length * 2, 1);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, color: "#f1e8da" });
  }, [length]);
  const planks = useMemo(() => {
    const rnd = mulberry32(4);
    return [-0.48, -0.24, 0, 0.24, 0.48].map((z) => ({ z, dy: (rnd() - 0.5) * 0.004, tone: 0.85 + rnd() * 0.25 }));
  }, []);

  const candles = useMemo(
    () => Array.from({ length: COURSE_COUNT - 1 }, (_, i) => (plateX(i) + plateX(i + 1)) / 2),
    [],
  );
  const quality = useStore((s) => s.quality);

  return (
    <group>
      {planks.map((p, i) => (
        <mesh key={i} material={woodMat} position={[cx, TABLE_Y - 0.03 + p.dy, p.z]}>
          <boxGeometry args={[length, 0.06, 0.235]} />
        </mesh>
      ))}
      {/* trestle legs */}
      {Array.from({ length: Math.ceil(length / 4) + 1 }, (_, i) => TABLE_X0 + 0.4 + (i * (length - 0.8)) / Math.ceil(length / 4)).map((x) => (
        <group key={x} position-x={x}>
          <mesh material={m.wood} position={[0, (TABLE_Y - 0.06) / 2, 0]}>
            <boxGeometry args={[0.09, TABLE_Y - 0.06, 0.9]} />
          </mesh>
          <ContactShadow size={1.5} opacity={0.55} position-y={0.004} />
        </group>
      ))}
      <ContactShadow size={length + 1.5} opacity={0.5} position={[cx, 0.003, 0]} scale={[length + 1.5, 2.2, 1]} />
      {/* linen runner */}
      <mesh material={linenMat} position={[cx, TABLE_Y + 0.002, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[length - 0.2, 0.52]} />
      </mesh>
      {site.courses.map((c, i) => (
        <group key={c.id} position={[plateX(i), TABLE_Y + 0.004, PLATE_Z]}>
          <Turntable index={i}>
            <Dish course={c} />
          </Turntable>
          <PlaceSetting seed={i} />
          <ContactShadow size={0.7} opacity={0.5} position-y={0.001} />
        </group>
      ))}
      {candles.map((x, i) => (
        <group key={i} position={[x, TABLE_Y, -0.34]}>
          <mesh material={m.brass} position-y={0.02}>
            <cylinderGeometry args={[0.03, 0.04, 0.04, 14]} />
          </mesh>
          <mesh position-y={0.06}>
            <cylinderGeometry args={[0.018, 0.018, 0.04, 10]} />
            <meshStandardMaterial color="#efe3c8" roughness={0.6} />
          </mesh>
          {quality !== "low" && (
            <Flames count={2} position={[0, 0.08, 0]} radius={0.002} width={0.035} height={0.08} level={() => 0.4 + live.room * 0.6} seed={i + 20} />
          )}
          <GlowDisc size={0.6} position-y={0.003} rotation-x={-Math.PI / 2} color="#ff9a4a" intensity={0.35} level={roomLevel} />
        </group>
      ))}
    </group>
  );
}

/**
 * Warm key light that follows the active plate. Lives outside the deferred
 * table stage so the scene's light count never changes (a change would
 * force every lit material to recompile).
 */
export function PlateSpot() {
  const spot = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    const x = plateX(live.course);
    target.position.set(x, TABLE_Y, PLATE_Z);
    target.updateMatrixWorld();
    if (spot.current) {
      spot.current.position.set(x + 0.4, 3.1, 1.3);
      spot.current.intensity = 26 * live.room;
    }
  });

  return (
    <>
      <primitive object={target} />
      <spotLight
        ref={spot}
        target={target}
        color="#ffcf9a"
        angle={0.32}
        penumbra={0.85}
        distance={6}
        decay={1.4}
      />
    </>
  );
}

/* ───────────────────────────── Pendants ───────────────────────────── */

function Pendant({ x, z = 0, y = 2.35, seed = 0, poolY = TABLE_Y + 0.004, scale = 1 }: { x: number; z?: number; y?: number; seed?: number; poolY?: number; scale?: number }) {
  const m = materials();
  const ref = useRef<THREE.Group>(null);
  const shade = useMemo(
    () =>
      new THREE.LatheGeometry(
        [
          [0.02, 0.2],
          [0.05, 0.19],
          [0.12, 0.1],
          [0.2, 0.0],
          [0.2, -0.005],
        ].map(([a, b]) => new THREE.Vector2(a, b)),
        32,
      ),
    [],
  );
  const inner = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#ffb36b", side: THREE.BackSide, toneMapped: false }),
    [],
  );
  const bulb = useMemo(() => new THREE.MeshBasicMaterial({ color: "#fff1d6", toneMapped: false }), []);
  const cordLen = 4.6 - y;
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const g = ref.current;
    const amp = useStore.getState().reducedMotion ? 0.2 : 1;
    if (g) {
      g.rotation.z = Math.sin(t * 0.55 + seed) * 0.035 * amp;
      g.rotation.x = Math.sin(t * 0.42 + seed * 1.7) * 0.025 * amp;
    }
    const k = 0.25 + live.room * 1.1;
    const f = flicker(t * 0.3, seed) * 0.2 + 0.8;
    inner.color.setRGB(1.0 * k * f, 0.62 * k * f, 0.32 * k * f);
    bulb.color.setRGB(3.2 * k, 2.6 * k, 1.8 * k);
  });
  return (
    <group position={[x, 4.6, z]} scale={scale}>
      <group ref={ref}>
        <mesh material={m.cord} position-y={-cordLen / 2}>
          <cylinderGeometry args={[0.004, 0.004, cordLen, 4]} />
        </mesh>
        <group position-y={-cordLen}>
          <mesh geometry={shade} material={m.copper} />
          <mesh geometry={shade} material={inner} scale={0.985} />
          <mesh material={bulb} position-y={0.03}>
            <sphereGeometry args={[0.045, 16, 10]} />
          </mesh>
        </group>
      </group>
      <GlowDisc
        size={1.6}
        position-y={poolY - 4.6}
        rotation-x={-Math.PI / 2}
        color="#ffae62"
        intensity={0.4}
        level={roomLevel}
      />
    </group>
  );
}

export function Pendants() {
  return (
    <group>
      {PENDANTS_X.map((x, i) => (
        <Pendant key={x} x={x} seed={i * 1.3} />
      ))}
    </group>
  );
}

/* ───────────────────────────── The room ───────────────────────────── */

function SideTable({ x, z }: { x: number; z: number }) {
  const m = materials();
  return (
    <group position={[x, 0, z]}>
      <mesh material={m.wood} position-y={0.74}>
        <cylinderGeometry args={[0.55, 0.55, 0.04, 32]} />
      </mesh>
      <mesh material={m.iron} position-y={0.37}>
        <cylinderGeometry args={[0.04, 0.06, 0.72, 8]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.75, 0, 0]} rotation-y={s > 0 ? -Math.PI / 2 : Math.PI / 2}>
          <mesh material={m.chair} position-y={0.45}>
            <boxGeometry args={[0.42, 0.04, 0.42]} />
          </mesh>
          <mesh material={m.chair} position={[0, 0.72, -0.2]}>
            <boxGeometry args={[0.42, 0.52, 0.04]} />
          </mesh>
          <mesh material={m.chair} position-y={0.22}>
            <boxGeometry args={[0.36, 0.44, 0.36]} />
          </mesh>
        </group>
      ))}
      <mesh material={m.brass} position-y={0.79}>
        <cylinderGeometry args={[0.03, 0.04, 0.06, 12]} />
      </mesh>
      <GlowDisc size={1.4} position-y={0.765} rotation-x={-Math.PI / 2} color="#ff9a4a" intensity={0.3} level={roomLevel} />
      <ContactShadow size={2.2} opacity={0.6} position-y={0.004} />
    </group>
  );
}

export function Room() {
  const floorMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: floorTexture(), roughness: 0.85, color: "#7a6a5e" }),
    [],
  );
  const wallMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: plasterTexture(), roughness: 0.95, color: "#9a8070" }),
    [],
  );
  const m = materials();
  const fill = useRef<THREE.PointLight>(null);
  const cool = useRef<THREE.PointLight>(null);
  useFrame(() => {
    if (fill.current) fill.current.intensity = 14 * live.room;
    if (cool.current) cool.current.intensity = 1.5 + 3 * live.room;
  });
  return (
    <group>
      <mesh material={floorMat} rotation-x={-Math.PI / 2} position={[12, 0, 0]}>
        <planeGeometry args={[70, 34]} />
      </mesh>
      <mesh material={wallMat} position={[12, 3, -7]}>
        <planeGeometry args={[70, 6]} />
      </mesh>
      {/* niches with brass vessels along the back wall */}
      {[2, 7, 12, 17, 22].map((x, i) => (
        <group key={x} position={[x, 1.6, -6.9]}>
          <mesh material={m.ceramicDark} position-z={0.02}>
            <boxGeometry args={[1.4, 1.8, 0.04]} />
          </mesh>
          <mesh material={i % 2 ? m.brass : m.copper} position={[-0.25, -0.55, 0.2]}>
            <sphereGeometry args={[0.18, 18, 12]} />
          </mesh>
          <mesh material={m.copperDark} position={[0.25, -0.6, 0.2]}>
            <cylinderGeometry args={[0.1, 0.14, 0.26, 16]} />
          </mesh>
          <GlowDisc size={2.2} position-z={0.05} color="#ff9050" intensity={0.12} level={roomLevel} />
        </group>
      ))}
      {[3.5, 9, 14.5, 20].map((x) => (
        <SideTable key={x} x={x} z={-4.3} />
      ))}
      {[3.5, 9, 14.5, 20].map((x, i) => (
        <Pendant key={x} x={x} z={-4.3} y={2.5} seed={i * 2.1 + 3} poolY={0.77} scale={0.9} />
      ))}
      <pointLight ref={fill} position={[11, 3.2, -2.5]} color="#ff9a5a" distance={22} decay={1.2} />
      <pointLight ref={cool} position={[26, 3.5, 6]} color="#5a7bb0" distance={30} decay={1.5} />
    </group>
  );
}
