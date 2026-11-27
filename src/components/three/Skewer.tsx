"use client";

import { forwardRef, useMemo } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { mulberry32, noise3 } from "@/lib/utils";
import { materials } from "./materials";

export type PieceKind = "meat" | "paneer" | "onion" | "pepper";

/** Bakes a char mask into vertex colours (r = char amount) + lumpy displacement. */
export function charGeometry(base: THREE.BufferGeometry, seed: number, lump = 0.12, charAmt = 0.6) {
  // weld seams so displacement + normals stay smooth (no faceting / cracks)
  const stripped = base.clone();
  stripped.deleteAttribute("normal");
  stripped.deleteAttribute("uv");
  const g = mergeVertices(stripped, 1e-4);
  g.computeVertexNormals();
  const pos = g.attributes.position as THREE.BufferAttribute;
  const nrm = g.attributes.normal as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    n.fromBufferAttribute(nrm, i);
    const k = noise3(v.x * 9 + seed, v.y * 9, v.z * 9);
    const d = (k - 0.5) * lump * 0.25;
    v.addScaledVector(n, d);
    pos.setXYZ(i, v.x, v.y, v.z);
    const c = noise3(v.x * 14 + seed * 3, v.y * 14, v.z * 14);
    const char = Math.min(1, Math.max(0, (c - (1 - charAmt)) * 2.4));
    // vertex colour: darken where charred (also used as a mask in the doneness shader)
    const shade = 1 - char * 0.92;
    colors.set([shade, shade, shade], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

const geoCache = new Map<string, THREE.BufferGeometry>();
function pieceGeometry(kind: PieceKind, seed: number) {
  const key = `${kind}-${seed % 6}`;
  const hit = geoCache.get(key);
  if (hit) return hit;
  let base: THREE.BufferGeometry;
  switch (kind) {
    case "meat":
      base = new THREE.CapsuleGeometry(0.045, 0.035, 4, 10);
      base.rotateZ(Math.PI / 2);
      base.scale(1, 0.95, 1.05);
      break;
    case "paneer":
      base = new THREE.BoxGeometry(0.075, 0.075, 0.075, 4, 4, 4);
      break;
    case "onion":
      base = new THREE.CylinderGeometry(0.045, 0.045, 0.02, 14, 1);
      base.rotateZ(Math.PI / 2);
      break;
    case "pepper":
      base = new THREE.BoxGeometry(0.02, 0.07, 0.07, 2, 4, 4);
      break;
  }
  const g = charGeometry(base, (seed % 6) + 1, kind === "meat" ? 0.4 : 0.15, kind === "onion" ? 0.3 : 0.55);
  geoCache.set(key, g);
  return g;
}

const defaultPieceMaterials = (() => {
  let m: Record<PieceKind, THREE.MeshStandardMaterial> | null = null;
  return () => {
    if (!m)
      m = {
        meat: new THREE.MeshStandardMaterial({ color: "#a2461f", roughness: 0.55, vertexColors: true }),
        paneer: new THREE.MeshStandardMaterial({ color: "#e9b766", roughness: 0.6, vertexColors: true }),
        onion: new THREE.MeshStandardMaterial({ color: "#c9a2b6", roughness: 0.4, vertexColors: true }),
        pepper: new THREE.MeshStandardMaterial({ color: "#3f7a24", roughness: 0.45, vertexColors: true }),
      };
    return m;
  };
})();

interface SkewerProps extends Omit<React.ComponentProps<"group">, "children"> {
  pattern?: PieceKind[];
  length?: number;
  /** Override materials per piece kind (used by the doneness skewer). */
  pieceMaterials?: Partial<Record<PieceKind, THREE.Material>>;
}

/** A metal skewer threaded with stylised, lightly charred pieces along X. */
export const Skewer = forwardRef<THREE.Group, SkewerProps>(function Skewer(
  { pattern = ["meat", "onion", "meat", "pepper", "meat", "onion", "meat"], length = 0.9, pieceMaterials, ...props },
  ref,
) {
  const mats = defaultPieceMaterials();
  const pieces = useMemo(() => {
    const rnd = mulberry32(pattern.length * 17);
    const gap = 0.088;
    const start = -((pattern.length - 1) * gap) / 2;
    return pattern.map((kind, i) => ({
      kind,
      x: start + i * gap,
      rot: rnd() * Math.PI * 2,
      geo: pieceGeometry(kind, i),
    }));
  }, [pattern]);
  const m = materials();
  return (
    <group ref={ref} {...props}>
      <mesh material={m.skewer} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.006, 0.006, length, 6]} />
      </mesh>
      {/* handle loop */}
      <mesh material={m.copper} position-x={length / 2 + 0.03} rotation-y={Math.PI / 2}>
        <torusGeometry args={[0.025, 0.005, 6, 16]} />
      </mesh>
      {pieces.map((p, i) => (
        <mesh
          key={i}
          geometry={p.geo}
          material={pieceMaterials?.[p.kind] ?? mats[p.kind]}
          position-x={p.x}
          rotation-x={p.rot}
        />
      ))}
    </group>
  );
});
