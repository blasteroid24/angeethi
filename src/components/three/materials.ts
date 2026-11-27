"use client";

import * as THREE from "three";
import { brickTexture, clayTexture } from "@/lib/textures";

/** Shared PBR materials (module singletons → minimal programs & state changes). */
let cache: ReturnType<typeof build> | null = null;

function build() {
  return {
    copper: new THREE.MeshStandardMaterial({ color: "#b87333", metalness: 1, roughness: 0.32 }),
    copperDark: new THREE.MeshStandardMaterial({ color: "#6e3d1c", metalness: 1, roughness: 0.45 }),
    brass: new THREE.MeshStandardMaterial({ color: "#c9a24a", metalness: 1, roughness: 0.28 }),
    steel: new THREE.MeshStandardMaterial({ color: "#d4d2cf", metalness: 1, roughness: 0.22 }),
    iron: new THREE.MeshStandardMaterial({ color: "#2a2522", metalness: 0.85, roughness: 0.55 }),
    ironHot: new THREE.MeshStandardMaterial({
      color: "#2a2522",
      metalness: 0.8,
      roughness: 0.5,
      emissive: new THREE.Color("#ff4a12"),
      emissiveIntensity: 0.0,
    }),
    clay: new THREE.MeshStandardMaterial({ map: clayTexture(), color: "#c9a08a", roughness: 0.93, metalness: 0 }),
    clayDark: new THREE.MeshStandardMaterial({ map: brickTexture(), color: "#a08070", roughness: 0.95 }),
    ceramic: new THREE.MeshStandardMaterial({ color: "#efe6d8", roughness: 0.35 }),
    ceramicDark: new THREE.MeshStandardMaterial({ color: "#1a1614", roughness: 0.4, metalness: 0.1 }),
    glass: new THREE.MeshStandardMaterial({
      color: "#f6efe4",
      roughness: 0.04,
      metalness: 0.1,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
    cord: new THREE.MeshStandardMaterial({ color: "#0f0d0c", roughness: 0.8 }),
    wood: new THREE.MeshStandardMaterial({ color: "#5b3a24", roughness: 0.7 }),
    chair: new THREE.MeshStandardMaterial({ color: "#2b1a10", roughness: 0.75 }),
    skewer: new THREE.MeshStandardMaterial({ color: "#9a9894", metalness: 1, roughness: 0.35 }),
    herb: new THREE.MeshStandardMaterial({ color: "#4d7a2a", roughness: 0.6 }),
  };
}

export function materials() {
  if (!cache) cache = build();
  return cache;
}
