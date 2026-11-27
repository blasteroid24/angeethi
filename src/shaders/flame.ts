import { billboardGLSL, noiseGLSL } from "./noise";

/**
 * Layered flame billboards. Upward-scrolling fbm carves a tapered tongue,
 * coloured through a blackbody-ish ramp. Additive, no depth write.
 */
export const flameVertex = /* glsl */ `
attribute float aSeed;
varying vec2 vUv;
varying float vSeed;
${billboardGLSL}
void main() {
  vUv = uv;
  vSeed = aSeed;
  vec3 world = billboardWorld(position, instanceMatrix);
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;

export const flameFragment = /* glsl */ `
uniform float uTime;
uniform float uIntensity;
varying vec2 vUv;
varying float vSeed;
${noiseGLSL}
void main() {
  vec2 uv = vUv;
  float t = uTime * (1.1 + vSeed * 0.5);
  // two scrolling octaves for licking motion
  float n1 = fbm(vec2(uv.x * 2.4 + vSeed * 13.0, uv.y * 2.2 - t * 1.7));
  float n2 = fbm(vec2(uv.x * 5.0 - vSeed * 7.0, uv.y * 4.5 - t * 2.9));
  float n = n1 * 0.65 + n2 * 0.35;

  // sway grows with height
  float sway = (n1 - 0.5) * 0.55 * uv.y + sin(t * 1.3 + vSeed * 6.0) * 0.04 * uv.y;
  float x = uv.x - 0.5 + sway;
  float width = mix(0.36, 0.02, pow(uv.y, 0.85));
  float body = 1.0 - smoothstep(width * 0.35, width, abs(x));
  body *= smoothstep(0.0, 0.12, uv.y);                 // soft base
  float heat = body * (n * 1.6 - uv.y * 0.95 + 0.25);   // erode the top
  heat = clamp(heat, 0.0, 1.0);
  heat *= smoothstep(1.0, 0.55, uv.y);                 // fade tip

  vec3 deep  = vec3(0.55, 0.06, 0.01);
  vec3 ember = vec3(1.0, 0.36, 0.08);
  vec3 gold  = vec3(1.0, 0.72, 0.32);
  vec3 core  = vec3(1.0, 0.93, 0.78);
  vec3 col = mix(deep, ember, smoothstep(0.05, 0.35, heat));
  col = mix(col, gold, smoothstep(0.35, 0.65, heat));
  col = mix(col, core, smoothstep(0.82, 1.0, heat) * 0.7);

  float a = smoothstep(0.02, 0.4, heat) * uIntensity;
  if (a < 0.003) discard;
  gl_FragColor = vec4(col * a * 0.6, a);
}
`;
