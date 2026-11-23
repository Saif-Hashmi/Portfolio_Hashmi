/**
 * LIVE BACKGROUND — 2D SIMPLEX NOISE (JavaScript version).
 *
 * The particles read this to decide which way to drift: nearby particles get
 * similar directions, so they flow together like dust in slow air.
 * Based on Stefan Gustavson's public-domain simplex noise.
 */

const F2 = 0.5 * (Math.sqrt(3) - 1);
const G2 = (3 - Math.sqrt(3)) / 6;

/* 8 gradient directions, stored flat as [x0, y0, x1, y1, ...]. */
const GRAD = new Float32Array([1, 1, -1, 1, 1, -1, -1, -1, 1, 0, -1, 0, 0, 1, 0, -1]);

/**
 * Small seeded random generator (mulberry32) so the field looks the same on
 * every visit.
 */
function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Creates a 2D noise function.
 * @param seed - any number; same seed = same pattern
 * @returns noise(x, y) → a smooth value between about -1 and 1
 */
export function createNoise2D(seed = 7): (x: number, y: number) => number {
  const random = seededRandom(seed);
  // Shuffled permutation table, doubled to avoid wrapping math.
  const base = new Uint8Array(256).map((_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const tmp = base[i] ?? 0;
    base[i] = base[j] ?? 0;
    base[j] = tmp;
  }
  const perm = new Uint8Array(512);
  for (let i = 0; i < 512; i++) perm[i] = base[i & 255] ?? 0;

  /** Contribution of one simplex corner. */
  const corner = (gi: number, x: number, y: number): number => {
    let t = 0.5 - x * x - y * y;
    if (t < 0) return 0;
    t *= t;
    const g = (gi % 8) * 2;
    return t * t * ((GRAD[g] ?? 0) * x + (GRAD[g + 1] ?? 0) * y);
  };

  return (x: number, y: number): number => {
    const s = (x + y) * F2;
    const i = Math.floor(x + s);
    const j = Math.floor(y + s);
    const t = (i + j) * G2;
    const x0 = x - (i - t);
    const y0 = y - (j - t);
    const i1 = x0 > y0 ? 1 : 0;
    const j1 = x0 > y0 ? 0 : 1;
    const x1 = x0 - i1 + G2;
    const y1 = y0 - j1 + G2;
    const x2 = x0 - 1 + 2 * G2;
    const y2 = y0 - 1 + 2 * G2;
    const ii = i & 255;
    const jj = j & 255;
    const g0 = perm[ii + (perm[jj] ?? 0)] ?? 0;
    const g1 = perm[ii + i1 + (perm[jj + j1] ?? 0)] ?? 0;
    const g2 = perm[ii + 1 + (perm[jj + 1] ?? 0)] ?? 0;
    return 70 * (corner(g0, x0, y0) + corner(g1, x1, y1) + corner(g2, x2, y2));
  };
}
