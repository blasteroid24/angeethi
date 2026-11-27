import { billboardGLSL, noiseGLSL } from "./noise";

/**
 * Embers are fully GPU-driven: each point derives its life from time + seed,
 * so the CPU never touches the buffer after creation.
 */
export const emberVertex = /* glsl */ `
uniform float uTime;
uniform float uHeight;
uniform float uSpread;
uniform float uSize;
uniform float uPixelRatio;
attribute vec4 aSeed; // x,y,z random, w speed
varying float vLife;
varying float vSeed;
void main() {
  float speed = 0.18 + aSeed.w * 0.35;
  float life = fract(uTime * speed * 0.35 + aSeed.x * 7.13);
  vLife = life;
  vSeed = aSeed.y;
  vec3 p = position;
  float h = life * uHeight * (0.6 + aSeed.z * 0.8);
  p.y += h;
  float swirl = uTime * (0.6 + aSeed.y) + aSeed.z * 6.2831;
  p.x += (aSeed.x - 0.5) * uSpread * (0.3 + life) + sin(swirl + h * 3.0) * 0.08 * life;
  p.z += (aSeed.z - 0.5) * uSpread * (0.3 + life) + cos(swirl * 0.8 + h * 2.0) * 0.08 * life;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = uSize * (0.4 + aSeed.y * 0.9) * (1.0 - life * 0.6);
  gl_PointSize = size * uPixelRatio * (1.0 / -mv.z);
}
`;

export const emberFragment = /* glsl */ `
uniform float uIntensity;
uniform float uTime;
varying float vLife;
varying float vSeed;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float core = smoothstep(0.5, 0.0, d);
  float flicker = 0.65 + 0.35 * sin(uTime * (8.0 + vSeed * 9.0) + vSeed * 40.0);
  float fade = smoothstep(0.0, 0.08, vLife) * (1.0 - smoothstep(0.55, 1.0, vLife));
  vec3 col = mix(vec3(1.0, 0.85, 0.55), vec3(1.0, 0.3, 0.05), vLife);
  float a = core * core * fade * flicker * uIntensity;
  if (a < 0.004) discard;
  gl_FragColor = vec4(col * a * 2.2, a);
}
`;

/** Soft smoke wisps: instanced upright billboards rising, twisting, fading. */
export const smokeVertex = /* glsl */ `
uniform float uTime;
uniform float uRise;
attribute float aSeed;
varying vec2 vUv;
varying float vLife;
varying float vSeed;
${billboardGLSL}
void main() {
  vUv = uv;
  vSeed = aSeed;
  float life = fract(uTime * 0.06 * (0.7 + aSeed * 0.6) + aSeed * 3.7);
  vLife = life;
  vec3 local = position * (0.55 + life * 1.1);
  vec3 world = billboardWorld(local, instanceMatrix);
  world.y += life * uRise;
  world.x += sin(uTime * 0.25 + aSeed * 10.0) * 0.25 * life;
  world.z += cos(uTime * 0.2 + aSeed * 7.0) * 0.15 * life;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;

export const smokeFragment = /* glsl */ `
uniform float uTime;
uniform float uOpacity;
uniform vec3 uColor;
varying vec2 vUv;
varying float vLife;
varying float vSeed;
${noiseGLSL}
void main() {
  vec2 uv = vUv - 0.5;
  float r = length(uv);
  float ang = vLife * 2.0 + vSeed * 6.0;
  mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 p = rot * uv * 2.2;
  float n = fbm(p * 1.6 + vec2(vSeed * 9.0, -uTime * 0.12));
  float wisp = smoothstep(0.5, 0.05, r) * smoothstep(0.32, 0.8, n);
  float fade = smoothstep(0.0, 0.2, vLife) * (1.0 - smoothstep(0.5, 1.0, vLife));
  float a = wisp * fade * uOpacity;
  if (a < 0.003) discard;
  gl_FragColor = vec4(uColor, a);
}
`;
