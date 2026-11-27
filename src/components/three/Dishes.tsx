"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Course } from "@/data/site";
import { liquidFragment, liquidVertex } from "@/shaders/surfaces";
import { mulberry32, noise3 } from "@/lib/utils";
import { useStore } from "@/store/useStore";
import { uTime } from "./live";
import { materials } from "./materials";
import { Smoke } from "./Fire";
import { charGeometry, Skewer } from "./Skewer";

const lathe = (pts: [number, number][], seg = 40) =>
  new THREE.LatheGeometry(
    pts.map(([x, y]) => new THREE.Vector2(x, y)),
    seg,
  );

/* Shared geometries ----------------------------------------------------- */
let G: ReturnType<typeof buildGeometries> | null = null;
function buildGeometries() {
  return {
    thali: lathe([
      [0, 0],
      [0.3, 0],
      [0.33, 0.012],
      [0.345, 0.035],
      [0.34, 0.04],
      [0.32, 0.016],
      [0, 0.012],
    ]),
    plate: lathe([
      [0, 0],
      [0.18, 0],
      [0.22, 0.012],
      [0.26, 0.026],
      [0.255, 0.03],
      [0.2, 0.018],
      [0, 0.014],
    ]),
    bowl: lathe([
      [0, 0],
      [0.06, 0],
      [0.08, 0.01],
      [0.13, 0.05],
      [0.15, 0.095],
      [0.145, 0.1],
      [0.125, 0.06],
      [0.07, 0.025],
      [0, 0.02],
    ]),
    smallBowl: lathe([
      [0, 0],
      [0.035, 0],
      [0.06, 0.03],
      [0.068, 0.05],
      [0.062, 0.05],
      [0.05, 0.028],
      [0, 0.012],
    ]),
    tumbler: lathe([
      [0, 0],
      [0.035, 0],
      [0.042, 0.12],
      [0.038, 0.12],
      [0.031, 0.006],
      [0, 0.006],
    ]),
    glass: lathe(
      [
        [0, 0],
        [0.05, 0],
        [0.052, 0.006],
        [0.012, 0.012],
        [0.008, 0.09],
        [0.04, 0.12],
        [0.062, 0.2],
        [0.058, 0.2],
        [0.036, 0.122],
        [0.0, 0.1],
      ],
      32,
    ),
    liquidDisc: new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2),
  };
}
const geos = () => (G ??= buildGeometries());

function useLiquid(base: string, cream: string, creamAmt: number) {
  return useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: liquidVertex,
        fragmentShader: liquidFragment,
        uniforms: {
          uTime,
          uBase: { value: new THREE.Color(base) },
          uCream: { value: new THREE.Color(cream) },
          uCreamAmt: { value: creamAmt },
          uLight: { value: 1 },
        },
      }),
    [base, cream, creamAmt],
  );
}

/** Brass bowl with a swirling, cream-marbled surface. */
function CurryBowl({ base, cream, creamAmt = 0.8 }: { base: string; cream: string; creamAmt?: number }) {
  const g = geos();
  const m = materials();
  const liquid = useLiquid(base, cream, creamAmt);
  return (
    <group>
      <mesh geometry={g.bowl} material={m.brass} />
      <mesh geometry={g.liquidDisc} material={liquid} position-y={0.082} scale={0.138} />
      {/* coriander flecks */}
      <Flecks count={9} radius={0.08} y={0.085} color="#5f8f2f" />
    </group>
  );
}

function Flecks({ count, radius, y, color, size = 0.008 }: { count: number; radius: number; y: number; color: string; size?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.6 }), [color]);
  const geo = useMemo(() => new THREE.BoxGeometry(size, size * 0.3, size * 1.6), [size]);
  const setRef = (mesh: THREE.InstancedMesh | null) => {
    ref.current = mesh;
    if (!mesh) return;
    const rnd = mulberry32(count * 5 + Math.round(radius * 100));
    const mtx = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * radius;
      mtx.makeRotationY(rnd() * 6);
      mtx.setPosition(Math.cos(a) * r, y, Math.sin(a) * r);
      mesh.setMatrixAt(i, mtx);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  return <instancedMesh ref={setRef} args={[geo, mat, count]} />;
}

/** Blistered flatbread: displaced disc with noise-based char spots. */
function Naan({ base }: { base: string }) {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(0.16, 40, 14);
    g.scale(1.25, 0.14, 0.95);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color(base);
    const char = new THREE.Color("#2a160b");
    const tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const n = noise3(x * 22, 0, z * 22);
      const bubble = Math.max(0, n - 0.55) * 0.09;
      if (y > 0) pos.setY(i, y + bubble);
      const spot = Math.max(0, Math.min(1, (noise3(x * 30 + 4, 1, z * 30) - 0.62) * 4 + bubble * 8));
      tmp.copy(c).lerp(char, y > 0 ? spot : 0.4);
      colors.set([tmp.r, tmp.g, tmp.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, [base]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }), []);
  const ghee = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#f0c36a", roughness: 0.15, transparent: true, opacity: 0.25 }),
    [],
  );
  return (
    <group>
      <mesh geometry={geos().plate} material={materials().ceramicDark} />
      <group position-y={0.035} rotation-y={0.4}>
        <mesh geometry={geo} material={mat} position={[-0.03, 0, 0.02]} />
        <mesh geometry={geo} material={mat} position={[0.04, 0.03, -0.03]} rotation-y={1.2} scale={0.85} />
        <mesh geometry={geo} material={ghee} position={[0.04, 0.034, -0.03]} rotation-y={1.2} scale={0.86} />
      </group>
    </group>
  );
}

/** Beetroot galouti: three soft patties with mint chutney dots. */
function Galouti({ base, accent }: { base: string; accent: string }) {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(0.055, 24, 10);
    g.scale(1, 0.38, 1);
    return charGeometry(g, 2, 0.05, 0.35);
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: base, roughness: 0.6, vertexColors: true }), [base]);
  const mint = useMemo(() => new THREE.MeshStandardMaterial({ color: accent, roughness: 0.3 }), [accent]);
  return (
    <group>
      <mesh geometry={geos().plate} material={materials().ceramic} />
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2;
        return <mesh key={i} geometry={geo} material={mat} position={[Math.cos(a) * 0.075, 0.03, Math.sin(a) * 0.075]} />;
      })}
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 + 0.3;
        return (
          <mesh key={i} material={mint} position={[Math.cos(a) * 0.17, 0.024, Math.sin(a) * 0.17]} scale={[1, 0.4, 1]}>
            <sphereGeometry args={[0.011, 10, 6]} />
          </mesh>
        );
      })}
      <Flecks count={10} radius={0.1} y={0.05} color="#d9365e" size={0.006} />
    </group>
  );
}

/** Raan: glazed lamb shank with bone, on a dark plate. */
function Raan({ base, accent }: { base: string; accent: string }) {
  const geo = useMemo(() => {
    const g = new THREE.CapsuleGeometry(0.07, 0.17, 6, 16);
    g.rotateZ(Math.PI / 2);
    // taper toward the bone end
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const k = 1 - Math.max(0, x) * 2.4;
      pos.setY(i, pos.getY(i) * k);
      pos.setZ(i, pos.getZ(i) * k);
    }
    return charGeometry(g, 5, 0.6, 0.7);
  }, []);
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: base, roughness: 0.32, metalness: 0.05, vertexColors: true }),
    [base],
  );
  const bone = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e9dcc4", roughness: 0.5 }), []);
  const glaze = useMemo(() => new THREE.MeshStandardMaterial({ color: accent, roughness: 0.2 }), [accent]);
  return (
    <group>
      <mesh geometry={geos().thali} material={materials().ceramicDark} scale={0.85} />
      <group position-y={0.075} rotation-y={0.5}>
        <mesh geometry={geo} material={mat} />
        <mesh material={bone} position-x={0.2} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.014, 0.016, 0.12, 8]} />
        </mesh>
        <mesh material={bone} position-x={0.265}>
          <sphereGeometry args={[0.022, 10, 8]} />
        </mesh>
      </group>
      <mesh material={glaze} position={[-0.12, 0.03, 0.1]} scale={[1, 0.25, 1]}>
        <sphereGeometry args={[0.035, 12, 8]} />
      </mesh>
      <Flecks count={14} radius={0.18} y={0.03} color="#c43a2b" size={0.007} />
    </group>
  );
}

/** Jalebi spiral as a tube over a rabri pool, with drifting smoke. */
function Dessert({ base, accent }: { base: string; accent: string }) {
  const spiral = useMemo(() => {
    const pts = Array.from({ length: 120 }, (_, i) => {
      const t = i / 119;
      const a = t * Math.PI * 2 * 3.2;
      const r = 0.012 + t * 0.07;
      return new THREE.Vector3(Math.cos(a) * r, Math.sin(t * 40) * 0.004, Math.sin(a) * r);
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.011, 8, false);
  }, []);
  const jalebi = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: base,
        roughness: 0.18,
        metalness: 0.05,
        emissive: new THREE.Color("#5a1d00"),
        emissiveIntensity: 0.4,
      }),
    [base],
  );
  const rabri = useLiquid(accent, "#fff8e8", 0.35);
  const quality = useStore((s) => s.quality);
  return (
    <group>
      <mesh geometry={geos().plate} material={materials().ceramicDark} />
      <mesh geometry={geos().liquidDisc} material={rabri} position-y={0.019} scale={0.15} />
      <mesh geometry={spiral} material={jalebi} position={[0.02, 0.035, 0]} rotation-z={0.06} />
      <mesh geometry={spiral} material={jalebi} position={[-0.07, 0.03, 0.06]} scale={0.6} />
      <Flecks count={12} radius={0.12} y={0.024} color="#7aa83a" size={0.006} />
      {quality !== "low" && (
        <Smoke count={4} position={[0, 0.06, 0]} size={0.18} rise={0.45} spread={0.08} opacity={0.18} color="#cfc4b6" seed={31} />
      )}
    </group>
  );
}

/** Smoked jaljeera in a coupe with mint, under drifting smoke. */
function Mocktail({ base, accent }: { base: string; accent: string }) {
  const g = geos();
  const liquid = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: base,
        roughness: 0.1,
        transparent: true,
        opacity: 0.85,
        emissive: new THREE.Color(base),
        emissiveIntensity: 0.25,
      }),
    [base],
  );
  const liquidGeo = useMemo(
    () =>
      lathe(
        [
          [0, 0.104],
          [0.034, 0.124],
          [0.055, 0.18],
          [0, 0.18],
        ],
        32,
      ),
    [],
  );
  const mint = useMemo(() => new THREE.MeshStandardMaterial({ color: accent, roughness: 0.5, side: THREE.DoubleSide }), [accent]);
  const quality = useStore((s) => s.quality);
  return (
    <group>
      <mesh geometry={g.smallBowl} material={materials().copper} scale={[2.2, 0.4, 2.2]} />
      <group position-y={0.02}>
        <mesh geometry={liquidGeo} material={liquid} />
        <mesh geometry={g.glass} material={materials().glass} />
        {[0, 1, 2].map((i) => (
          <mesh key={i} material={mint} position={[0.012 * i - 0.01, 0.183, 0.008 * i]} rotation={[-Math.PI / 2 + 0.2, 0, i * 1.9]} scale={[1, 1.8, 1]}>
            <circleGeometry args={[0.012, 10]} />
          </mesh>
        ))}
        {/* cumin-salt rim */}
        <mesh position-y={0.2} rotation-x={Math.PI / 2} material={materials().ceramic}>
          <torusGeometry args={[0.06, 0.003, 4, 40]} />
        </mesh>
      </group>
      <Smoke
        count={quality === "low" ? 3 : 7}
        position={[0, 0.2, 0]}
        size={0.22}
        rise={0.6}
        spread={0.06}
        opacity={0.22}
        color="#d8d2c8"
        seed={41}
      />
    </group>
  );
}

function Tikka() {
  return (
    <group>
      <mesh geometry={geos().thali} material={materials().copper} scale={0.85} />
      <Skewer position={[0, 0.06, -0.05]} rotation-y={0.25} length={0.62} pattern={["paneer", "pepper", "paneer", "onion", "paneer", "pepper"]} />
      <Skewer position={[0, 0.06, 0.07]} rotation-y={0.15} length={0.62} pattern={["paneer", "onion", "paneer", "pepper", "paneer"]} />
      <mesh position={[0.17, 0.025, 0.16]} material={materials().brass}>
        <cylinderGeometry args={[0.04, 0.03, 0.03, 18]} />
      </mesh>
    </group>
  );
}

/** Renders the procedural dish for a course. */
export function Dish({ course }: { course: Course }) {
  const { base, accent } = course.palette;
  switch (course.kind) {
    case "galouti":
      return <Galouti base={base} accent={accent} />;
    case "tikka":
      return <Tikka />;
    case "curry":
      return (
        <group>
          <mesh geometry={geos().thali} material={materials().copper} scale={0.7} />
          <group position-y={0.012}>
            <CurryBowl base={base} cream={accent} creamAmt={0.45} />
          </group>
        </group>
      );
    case "raan":
      return <Raan base={base} accent={accent} />;
    case "dal":
      return (
        <group>
          <mesh geometry={geos().thali} material={materials().copperDark} scale={0.7} />
          <group position-y={0.012}>
            <CurryBowl base={base} cream={accent} creamAmt={0.95} />
          </group>
        </group>
      );
    case "naan":
      return <Naan base={base} />;
    case "dessert":
      return <Dessert base={base} accent={accent} />;
    case "mocktail":
      return <Mocktail base={base} accent={accent} />;
  }
}

/** Table setting accessories around each course. */
export function PlaceSetting({ seed }: { seed: number }) {
  const g = geos();
  const m = materials();
  const rnd = mulberry32(seed + 1);
  const flip = rnd() > 0.5 ? 1 : -1;
  return (
    <group>
      <mesh geometry={g.tumbler} material={m.steel} position={[0.42 * flip, 0, -0.28]} />
      <mesh geometry={g.smallBowl} material={m.brass} position={[-0.38 * flip, 0, -0.3]} />
      <mesh geometry={g.smallBowl} material={m.brass} position={[-0.26 * flip, 0, -0.38]} scale={0.8} />
    </group>
  );
}

/** Rotate a dish slowly when it is the active course (subtle presentation turn). */
export function Turntable({ index, children }: { index: number; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const active = Math.abs(useStore.getState().activeCourse - index) < 0.5;
    g.rotation.y += dt * (active ? 0.12 : 0.02);
  });
  return <group ref={ref}>{children}</group>;
}
