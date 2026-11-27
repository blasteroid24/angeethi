"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { site, type DiningTable } from "@/data/site";
import { PLAN } from "@/lib/layout";
import { useStore } from "@/store/useStore";
import { materials } from "./materials";
import { ContactShadow, Flames, GlowDisc } from "./Fire";

/**
 * Only accept pointer events that land on the transparent "plan window"
 * of the reservation section — never through form controls or other UI.
 */
const fromPlanWindow = (e: ThreeEvent<PointerEvent | MouseEvent>) => {
  const target = e.nativeEvent.target as Element | null;
  return !!target?.closest?.("[data-plan-hit]");
};

const chairLayouts: Record<DiningTable["kind"], { top: [number, number]; chairs: [number, number, number][] }> = {
  two: { top: [0.7, 0.7], chairs: [[0, -0.55, 0], [0, 0.55, Math.PI]] },
  four: {
    top: [0.95, 0.95],
    chairs: [
      [0, -0.7, 0],
      [0, 0.7, Math.PI],
      [-0.7, 0, Math.PI / 2],
      [0.7, 0, -Math.PI / 2],
    ],
  },
  six: {
    top: [1.9, 0.9],
    chairs: [
      [-0.6, -0.68, 0],
      [0, -0.68, 0],
      [0.6, -0.68, 0],
      [-0.6, 0.68, Math.PI],
      [0, 0.68, Math.PI],
      [0.6, 0.68, Math.PI],
    ],
  },
  counter: {
    top: [4.4, 0.5],
    chairs: [-1.75, -1.05, -0.35, 0.35, 1.05, 1.75].map((x) => [x, -0.55, 0] as [number, number, number]),
  },
};

function PlanTable({ table }: { table: DiningTable }) {
  const lift = useRef<THREE.Group>(null);
  const layout = chairLayouts[table.kind];
  const topMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#e9dcc6",
        roughness: 0.55,
        emissive: new THREE.Color("#ff6a2b"),
        emissiveIntensity: 0,
      }),
    [],
  );
  const glow = useRef(0);
  const m = materials();

  useFrame((_, dt) => {
    const { hoveredTable, selectedTable } = useStore.getState();
    const sel = selectedTable === table.id;
    const hov = hoveredTable === table.id;
    const targetLift = sel ? 0.32 : hov ? 0.16 : 0;
    const g = lift.current;
    if (g) g.position.y = THREE.MathUtils.damp(g.position.y, targetLift, 5, dt);
    glow.current = THREE.MathUtils.damp(glow.current, sel ? 1 : hov ? 0.45 : 0, 5, dt);
    topMat.emissiveIntensity = glow.current * 1.6;
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    if (!fromPlanWindow(e)) return;
    e.stopPropagation();
    useStore.getState().set({ hoveredTable: table.id });
    document.body.dataset.cursor = "pointer";
  };
  const out = () => {
    if (useStore.getState().hoveredTable === table.id) useStore.getState().set({ hoveredTable: null });
    delete document.body.dataset.cursor;
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (!fromPlanWindow(e)) return;
    e.stopPropagation();
    useStore.getState().set({ selectedTable: table.id });
  };

  return (
    <group position={[table.position[0], 0, table.position[1]]} rotation-y={table.rotation ?? 0}>
      <group ref={lift}>
        {/* invisible, generous hit area */}
        <mesh visible={false} onPointerOver={over} onPointerOut={out} onClick={click} position-y={0.5}>
          <boxGeometry args={[layout.top[0] + 0.7, 1, layout.top[1] + 0.9]} />
        </mesh>
        <mesh material={topMat} position-y={0.42}>
          <boxGeometry args={[layout.top[0], 0.06, layout.top[1]]} />
        </mesh>
        <mesh material={m.wood} position-y={0.2}>
          <boxGeometry args={[Math.min(0.2, layout.top[0] * 0.3), 0.4, Math.min(0.2, layout.top[1] * 0.3)]} />
        </mesh>
        {layout.chairs.map(([x, z, r], i) => (
          <group key={i} position={[x, 0, z]} rotation-y={r}>
            <mesh material={m.chair} position-y={0.22}>
              <boxGeometry args={[0.34, 0.06, 0.32]} />
            </mesh>
            {table.kind !== "counter" && (
              <mesh material={m.chair} position={[0, 0.38, -0.15]}>
                <boxGeometry args={[0.34, 0.32, 0.04]} />
              </mesh>
            )}
          </group>
        ))}
      </group>
      <GlowDisc
        size={Math.max(layout.top[0], layout.top[1]) * 2.2}
        position-y={0.02}
        rotation-x={-Math.PI / 2}
        level={() => glow.current}
        intensity={0.9}
      />
      <ContactShadow size={Math.max(layout.top[0], layout.top[1]) * 1.8} opacity={0.5} position-y={0.012} />
    </group>
  );
}

/** Miniature architectural model of the dining room. */
export function FloorPlan() {
  const m = materials();
  const W = 9.4;
  const D = 7.6;
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#cdbca3", roughness: 0.8 }), []);
  const base = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a211c", roughness: 0.9 }), []);
  return (
    <group position={[PLAN[0], PLAN[1], PLAN[2]]}>
      <mesh material={base} position-y={-0.1}>
        <boxGeometry args={[W, 0.2, D]} />
      </mesh>
      <mesh material={m.copper} position-y={0.0}>
        <boxGeometry args={[W + 0.08, 0.02, D + 0.08]} />
      </mesh>
      <mesh material={base} position-y={0.012}>
        <boxGeometry args={[W, 0.01, D]} />
      </mesh>
      {/* low walls with a door gap at the front */}
      <mesh material={wall} position={[0, 0.25, -D / 2]}>
        <boxGeometry args={[W, 0.5, 0.08]} />
      </mesh>
      <mesh material={wall} position={[-W / 2, 0.25, 0]}>
        <boxGeometry args={[0.08, 0.5, D]} />
      </mesh>
      <mesh material={wall} position={[W / 2, 0.25, 0]}>
        <boxGeometry args={[0.08, 0.5, D]} />
      </mesh>
      <mesh material={wall} position={[-2.6, 0.25, D / 2]}>
        <boxGeometry args={[W / 2 - 0.4, 0.5, 0.08]} />
      </mesh>
      <mesh material={wall} position={[3.4, 0.25, D / 2]}>
        <boxGeometry args={[W / 2 - 2.6, 0.5, 0.08]} />
      </mesh>
      {/* open kitchen strip behind the chef's counter */}
      <mesh material={m.clayDark} position={[0, 0.2, 3.45]}>
        <boxGeometry args={[5.2, 0.4, 0.5]} />
      </mesh>
      <group position={[-1.6, 0.42, 3.45]}>
        <Flames count={3} radius={0.05} width={0.22} height={0.45} level={() => 0.9} seed={51} />
        <GlowDisc size={1.2} rotation-x={-Math.PI / 2} intensity={0.8} />
      </group>
      <group position={[1.4, 0.42, 3.45]}>
        <Flames count={3} radius={0.05} width={0.2} height={0.4} level={() => 0.8} seed={53} />
        <GlowDisc size={1.0} rotation-x={-Math.PI / 2} intensity={0.7} />
      </group>
      {site.tables.map((t) => (
        <PlanTable key={t.id} table={t} />
      ))}
    </group>
  );
}

/** Diorama lights, always mounted (stable light count, see PlateSpot). */
export function PlanLights() {
  return (
    <group position={[PLAN[0], PLAN[1], PLAN[2]]}>
      <pointLight position={[0, 5, 1.5]} intensity={40} color="#ffd2a0" distance={14} decay={1.5} />
      <pointLight position={[-3, 3, -2]} intensity={10} color="#ff8a4a" distance={10} decay={1.5} />
    </group>
  );
}
