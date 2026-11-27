"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type * as THREE from "three";

const ric = (cb: () => void, timeout: number) =>
  typeof window.requestIdleCallback === "function"
    ? window.requestIdleCallback(cb, { timeout })
    : (window.setTimeout(cb, 120) as unknown as number);
const cic = (id: number) =>
  typeof window.cancelIdleCallback === "function" ? window.cancelIdleCallback(id) : window.clearTimeout(id);

/**
 * Staged scene mounting. Children are created on an idle callback (after
 * `delay` ms), kept invisible while their shaders compile asynchronously,
 * then revealed — so no single task builds or compiles the whole set.
 */
export function Deferred({
  children,
  delay = 0,
  onReady,
}: {
  children: ReactNode;
  delay?: number;
  onReady?: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const group = useRef<THREE.Group>(null);
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    let id = 0;
    const t = window.setTimeout(() => {
      id = ric(() => setMounted(true), 1500);
    }, delay);
    return () => {
      window.clearTimeout(t);
      if (id) cic(id);
    };
  }, [delay]);

  useEffect(() => {
    const g = group.current;
    if (!mounted || !g) return;
    let alive = true;
    // compile() collects materials synchronously via traverseVisible, so the
    // group is visible only for that call; it stays hidden for rendering
    // until the (parallel) program linking resolves.
    g.visible = true;
    const pending = gl.compileAsync(g, camera, scene);
    g.visible = false;
    pending
      .catch(() => undefined)
      .then(() => {
        if (alive && group.current) {
          group.current.visible = true;
          onReady?.();
        }
      });
    return () => {
      alive = false;
    };
  }, [mounted, gl, camera, scene, onReady]);

  return mounted ? (
    <group ref={group} visible={false}>
      {children}
    </group>
  ) : null;
}
