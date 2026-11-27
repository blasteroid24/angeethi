"use client";

import * as THREE from "three";
import { mulberry32 } from "./utils";

/**
 * Procedural canvas textures (generated once, cached). No image files.
 */
const cache = new Map<string, THREE.Texture>();

function make(
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  { srgb = true, repeat = [1, 1] as [number, number] } = {},
) {
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 4;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

/** Long-grain timber: stretched bands, knots and fine pores. */
export function woodTexture() {
  return make("wood", 1024, 256, (ctx, w, h) => {
    const rnd = mulberry32(7);
    ctx.fillStyle = "#3b2416";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const y = rnd() * h;
      const amp = 2 + rnd() * 6;
      const freq = 0.002 + rnd() * 0.006;
      const phase = rnd() * 10;
      const light = rnd();
      ctx.strokeStyle =
        light > 0.5 ? `rgba(120,74,44,${0.12 + rnd() * 0.2})` : `rgba(18,10,6,${0.15 + rnd() * 0.25})`;
      ctx.lineWidth = 0.6 + rnd() * 2.4;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const yy = y + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 3.1) * amp * 0.3;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    for (let k = 0; k < 4; k++) {
      const x = rnd() * w;
      const y = rnd() * h;
      for (let r = 14; r > 1; r -= 2.5) {
        ctx.strokeStyle = `rgba(20,10,5,${0.25})`;
        ctx.beginPath();
        ctx.ellipse(x, y, r * 2.6, r, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = `rgba(0,0,0,${rnd() * 0.25})`;
      ctx.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1);
    }
  });
}

/** Coarse hand-loomed linen. */
export function linenTexture() {
  return make(
    "linen",
    256,
    256,
    (ctx, w, h) => {
      const rnd = mulberry32(3);
      ctx.fillStyle = "#d9cdb8";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        ctx.fillStyle = `rgba(90,70,50,${0.05 + rnd() * 0.12})`;
        ctx.fillRect(0, y, w, 1);
      }
      for (let x = 0; x < w; x += 2) {
        ctx.fillStyle = `rgba(255,250,240,${0.04 + rnd() * 0.1})`;
        ctx.fillRect(x, 0, 1, h);
      }
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = `rgba(120,90,60,${0.15})`;
        ctx.fillRect(rnd() * w, rnd() * h, 6 + rnd() * 20, 1);
      }
    },
    { repeat: [8, 1] },
  );
}

/** Dark lime-plaster wall with soft mottling. */
export function plasterTexture() {
  return make(
    "plaster",
    256,
    256,
    (ctx, w, h) => {
      const rnd = mulberry32(11);
      ctx.fillStyle = "#1c1512";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 180; i++) {
        const r = 6 + rnd() * 30;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        const tone = rnd() > 0.5 ? "60,44,34" : "8,6,5";
        g.addColorStop(0, `rgba(${tone},${0.05 + rnd() * 0.08})`);
        g.addColorStop(1, `rgba(${tone},0)`);
        ctx.save();
        ctx.translate(rnd() * w, rnd() * h);
        ctx.fillStyle = g;
        ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.restore();
      }
    },
    { repeat: [6, 2] },
  );
}

/** Large dark floorboards. */
export function floorTexture() {
  return make(
    "floor",
    512,
    512,
    (ctx, w, h) => {
      const rnd = mulberry32(19);
      const rows = 8;
      for (let r = 0; r < rows; r++) {
        const y = (r * h) / rows;
        const shade = 14 + rnd() * 10;
        ctx.fillStyle = `rgb(${shade + 8},${shade + 2},${shade - 2})`;
        ctx.fillRect(0, y, w, h / rows);
        for (let i = 0; i < 30; i++) {
          ctx.strokeStyle = `rgba(0,0,0,${0.1 + rnd() * 0.2})`;
          ctx.beginPath();
          const yy = y + rnd() * (h / rows);
          ctx.moveTo(0, yy);
          ctx.bezierCurveTo(w * 0.3, yy + rnd() * 4, w * 0.6, yy - rnd() * 4, w, yy);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.fillRect(0, y, w, 2);
        ctx.fillRect(rnd() * w, y, 2, h / rows);
      }
    },
    { repeat: [10, 10] },
  );
}

/** Hand-finished clay: warm mottling, horizontal throwing rings, soot near the mouth. */
export function clayTexture() {
  return make("clay", 512, 512, (ctx, w, h) => {
    const rnd = mulberry32(23);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#8a5034");
    g.addColorStop(0.7, "#6d3a24");
    g.addColorStop(1, "#4a2516");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      const r = 2 + rnd() * 22;
      ctx.fillStyle = rnd() > 0.5 ? `rgba(160,100,70,${rnd() * 0.08})` : `rgba(30,12,6,${rnd() * 0.12})`;
      ctx.beginPath();
      ctx.ellipse(rnd() * w, rnd() * h, r * 1.8, r, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let y = 0; y < h; y += 6 + rnd() * 10) {
      ctx.fillStyle = `rgba(20,8,4,${0.05 + rnd() * 0.08})`;
      ctx.fillRect(0, y, w, 1 + rnd() * 2);
    }
    const soot = ctx.createLinearGradient(0, h, 0, h * 0.72);
    soot.addColorStop(0, "rgba(10,5,3,0.85)");
    soot.addColorStop(1, "rgba(10,5,3,0)");
    ctx.fillStyle = soot;
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
  });
}

/** Old, soot-darkened brick for the tandoor plinth. */
export function brickTexture() {
  return make("brick", 256, 256, (ctx, w, h) => {
    const rnd = mulberry32(29);
    ctx.fillStyle = "#1a0f0a";
    ctx.fillRect(0, 0, w, h);
    const bh = 32, bw = 64;
    for (let row = 0; row < h / bh; row++) {
      const off = row % 2 ? bw / 2 : 0;
      for (let x = -bw; x < w + bw; x += bw) {
        const t = 40 + rnd() * 35;
        ctx.fillStyle = `rgb(${t + 30},${t * 0.55},${t * 0.4})`;
        ctx.fillRect(x + off + 2, row * bh + 2, bw - 4, bh - 4);
        ctx.fillStyle = `rgba(0,0,0,${rnd() * 0.35})`;
        ctx.fillRect(x + off + 2, row * bh + 2, bw - 4, bh - 4);
      }
    }
  });
}
