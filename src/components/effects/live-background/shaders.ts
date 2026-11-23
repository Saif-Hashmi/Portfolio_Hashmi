/**
 * LIVE BACKGROUND — GLSL SHADERS for the soft animated "fog".
 *
 * The fragment shader paints every pixel of the background:
 *   base color (page background)
 *   + glow A (dark: amber  / light: peach)  — drifts around the top-right
 *   + glow B (dark: indigo / light: stone)  — drifts around the bottom-left
 * Both glows are shaped by 3D simplex noise that moves in a closed loop, so
 * the motion repeats seamlessly every CYCLE_SECONDS.
 *
 * HOW TO CHANGE
 *  • Speed of the drift: CYCLE_SECONDS (bigger = slower; spec 30–40s).
 *  • Size of the cloud shapes: the `p * 0.9` / `p * 1.4` scales (bigger = smaller blobs).
 *  • Where the glows sit: the vec2(...) centers in `wA` / `wB`.
 *  • Glow colors & strength: CSS tokens --bg-fog-* in src/styles/globals.css.
 */

/** Seconds for one full, seamless loop of the fog motion. */
export const CYCLE_SECONDS = 36;

/* Vertex shader: draws one big triangle that covers the screen. */
export const vertexShader = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

/* Fragment shader: the fog itself. */
export const fragmentShader = /* glsl */ `
precision highp float;

uniform float uTime;        // seconds since start
uniform vec2  uResolution;  // canvas size in px
uniform vec3  uBase;        // page background color (0–1)
uniform vec3  uGlowA;       // first glow color
uniform vec3  uGlowB;       // second glow color
uniform float uStrength;    // glow opacity (0.10–0.25)
uniform float uVignette;    // 1 = darken edges (dark theme), 0 = off

varying vec2 vUv;

/* ---------- 3D simplex noise (Ashima Arts / Stefan Gustavson, MIT) ---------- */
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g  = step(x0.yzx, x0.xyz);
  vec3 l  = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j  = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x  = x_ * ns.x + ns.yyyy;
  vec4 y  = y_ * ns.x + ns.yyyy;
  vec4 h  = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

/* Tiny hash for dithering (prevents visible color banding in soft gradients). */
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = vec2(vUv.x * aspect, vUv.y);

  // Angle that goes once around a circle every ${CYCLE_SECONDS}s → seamless loop.
  float a = uTime * 6.28318530718 / ${CYCLE_SECONDS.toFixed(1)};
  vec3 loopA = vec3(cos(a), sin(a), sin(a) * 0.6) * 0.55;
  vec3 loopB = vec3(sin(a), cos(a), cos(a) * 0.6) * 0.45;

  // Two large cloud layers + one finer layer for texture.
  float n1   = snoise(vec3(p * 0.9, 0.0) + loopA);
  float n2   = snoise(vec3(p * 1.4 + 7.3, 3.1) + loopB);
  float fine = snoise(vec3(p * 2.6, 9.0) + loopA * 0.6);

  // Where each glow prefers to sit (uv: 0,0 = bottom-left).
  float wA = smoothstep(1.15, 0.0, distance(vUv, vec2(0.80, 0.82)));
  float wB = smoothstep(1.10, 0.0, distance(vUv, vec2(0.18, 0.22)));

  float gA = smoothstep(0.30, 1.0, n1 * 0.5 + 0.5 + fine * 0.18) * (0.35 + 0.65 * wA);
  float gB = smoothstep(0.30, 1.0, n2 * 0.5 + 0.5 - fine * 0.12) * (0.35 + 0.65 * wB);

  vec3 col = uBase;
  col = mix(col, uGlowA, clamp(gA * uStrength * 1.35, 0.0, 1.0));
  col = mix(col, uGlowB, clamp(gB * uStrength * 1.15, 0.0, 1.0));

  // Gentle vignette (dark theme): edges fall off toward deeper black.
  float vig = smoothstep(0.95, 0.25, length((vUv - 0.5) * vec2(aspect * 0.8, 1.0)));
  col = mix(col, col * 0.78, (1.0 - vig) * uVignette);

  // Dither ±0.5/255 to hide banding.
  col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;

  gl_FragColor = vec4(col, 1.0);
}
`;
