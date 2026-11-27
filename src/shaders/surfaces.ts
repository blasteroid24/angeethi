import { noiseGLSL } from "./noise";

/** Glowing coals: dark crust with pulsing, crack-like emissive veins. */
export const coalVertex = /* glsl */ `
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  vNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const coalFragment = /* glsl */ `
uniform float uTime;
uniform float uHeat;
varying vec3 vWorld;
varying vec3 vNormal;
${noiseGLSL}
void main() {
  vec2 p = vWorld.xz * 14.0 + vWorld.y * 6.0;
  float n = fbm(p + vec2(0.0, uTime * 0.08));
  // thin contour veins where the noise crosses bands → crack network
  float band = abs(fract(n * 5.0) - 0.5);
  float cracks = smoothstep(0.13, 0.0, band) * 0.7 + smoothstep(0.04, 0.0, band) * 0.5;
  float pulse = 0.7 + 0.3 * sin(uTime * 1.7 + n * 12.0) * sin(uTime * 0.9 + vWorld.x * 20.0);
  float up = clamp(vNormal.y * 0.5 + 0.5, 0.0, 1.0);
  // underside glows more (heat collects beneath)
  float under = 1.0 - up;
  float glow = (cracks * (0.6 + under * 0.8) + smoothstep(0.62, 0.8, n) * 0.25) * pulse * uHeat;
  vec3 crust = vec3(0.03, 0.025, 0.022) * (0.5 + up * 0.7);
  crust = mix(crust, vec3(0.16, 0.15, 0.14), smoothstep(0.7, 1.0, up) * (1.0 - uHeat) * n);
  vec3 hot = mix(vec3(0.75, 0.08, 0.01), vec3(1.0, 0.45, 0.1), cracks * pulse);
  gl_FragColor = vec4(crust + hot * glow * 1.8, 1.0);
}
`;

/**
 * Curry / dal / rabri surface: a slow polar swirl with cream marbling.
 * Unlit but faked: a soft specular streak from the firelight direction.
 */
export const liquidVertex = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const liquidFragment = /* glsl */ `
uniform float uTime;
uniform vec3 uBase;
uniform vec3 uCream;
uniform float uCreamAmt;
uniform float uLight;
varying vec2 vUv;
varying vec3 vWorld;
${noiseGLSL}
void main() {
  vec2 c = vUv - 0.5;
  float r = length(c) * 2.0;
  float a = atan(c.y, c.x);
  // swirl: angle offset grows toward centre and slowly rotates
  float sw = a + (1.0 - r) * 3.2 + uTime * 0.12;
  vec2 q = vec2(cos(sw), sin(sw)) * r;
  float n = fbm(q * 3.0 + uTime * 0.03);
  float marble = smoothstep(0.52, 0.62, fbm(q * 5.0 + n * 1.5));
  float spiral = smoothstep(0.08, 0.0, abs(fract(sw * 0.3183 + r * 2.0) - 0.5) - 0.38) * smoothstep(0.95, 0.4, r);
  float cream = clamp(marble * 0.6 + spiral * 0.8, 0.0, 1.0) * uCreamAmt;
  vec3 base = uBase * (0.75 + n * 0.5);
  // oil sheen near rim
  base += vec3(0.25, 0.08, 0.0) * smoothstep(0.7, 1.0, r) * 0.6;
  vec3 col = mix(base, uCream, cream);
  // fake spec from a warm key light
  float spec = pow(smoothstep(0.35, 0.0, length(c - vec2(-0.12, 0.14))), 3.0) * 0.35;
  col += vec3(1.0, 0.75, 0.45) * spec;
  col *= uLight;
  float edge = smoothstep(1.0, 0.94, r);
  gl_FragColor = vec4(col * edge, 1.0);
}
`;

/** Soft additive pool of light (pendants, active plate) — fake light, no cost. */
export const glowVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const glowFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;
varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float a = pow(clamp(1.0 - d, 0.0, 1.0), 2.2) * uIntensity;
  gl_FragColor = vec4(uColor * a, a);
}
`;

/** Faint radial contact shadow under objects (multiply-ish via normal blending). */
export const shadowFragment = /* glsl */ `
uniform float uOpacity;
varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float a = pow(clamp(1.0 - d, 0.0, 1.0), 1.6) * uOpacity;
  gl_FragColor = vec4(0.0, 0.0, 0.0, a);
}
`;
