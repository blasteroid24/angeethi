/** Shared GLSL noise helpers (value noise + fbm), inlined into shaders. */
export const noiseGLSL = /* glsl */ `
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
             mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = r * p * 2.03 + 11.7;
    a *= 0.5;
  }
  return v;
}
`;

/** Cylindrical billboard for instanced quads: stays upright, faces camera. */
export const billboardGLSL = /* glsl */ `
vec3 billboardWorld(vec3 local, mat4 inst) {
  vec4 c = modelMatrix * inst * vec4(0.0, 0.0, 0.0, 1.0);
  vec3 center = c.xyz;
  float sx = length((modelMatrix * inst)[0].xyz);
  float sy = length((modelMatrix * inst)[1].xyz);
  vec3 toCam = cameraPosition - center;
  toCam.y = 0.0;
  toCam = normalize(toCam + vec3(1e-4, 0.0, 0.0));
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), toCam));
  return center + right * local.x * sx + vec3(0.0, 1.0, 0.0) * local.y * sy;
}
`;
