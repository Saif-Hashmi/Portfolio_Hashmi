/**
 * LIVE BACKGROUND — THEME COLORS.
 *
 * Reads the background colors from the CSS tokens (--bg-fog-*, --bg-particle*)
 * in src/styles/globals.css, and smoothly blends from the old theme's colors
 * to the new one's when the theme changes (600 ms, ease-in-out).
 *
 * So to change background colors, edit the CSS tokens — not this file.
 */

/** Every number the background needs from the theme. Colors are 0–1 RGB. */
export type BackgroundPalette = {
  base: [number, number, number];
  glowA: [number, number, number];
  glowB: [number, number, number];
  strength: number;
  vignette: number;
  particle: [number, number, number];
  particleAlpha: number;
};

/** Duration of the color blend when switching themes (spec: 600 ms). */
export const THEME_BLEND_MS = 600;

/** Parses "242 165 65" → [0.95, 0.65, 0.25]. Falls back to `fallback` if unreadable. */
function readRgb(styles: CSSStyleDeclaration, name: string, fallback: [number, number, number]) {
  const parts = styles.getPropertyValue(name).trim().split(/\s+/).map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return fallback;
  return parts.map((n) => n / 255) as [number, number, number];
}

/** Parses a plain number token like "0.2". */
function readNumber(styles: CSSStyleDeclaration, name: string, fallback: number) {
  const value = parseFloat(styles.getPropertyValue(name));
  return Number.isNaN(value) ? fallback : value;
}

/**
 * Reads the current theme's background palette from the CSS tokens on <html>.
 * @returns a BackgroundPalette
 */
export function readPalette(): BackgroundPalette {
  const s = getComputedStyle(document.documentElement);
  return {
    base: readRgb(s, "--bg-fog-base", [0.04, 0.04, 0.043]),
    glowA: readRgb(s, "--bg-fog-glow-a", [0.95, 0.65, 0.25]),
    glowB: readRgb(s, "--bg-fog-glow-b", [0.36, 0.38, 0.84]),
    strength: readNumber(s, "--bg-fog-strength", 0.2),
    vignette: readNumber(s, "--bg-fog-vignette", 1),
    particle: readRgb(s, "--bg-particle", [0.93, 0.92, 0.89]),
    particleAlpha: readNumber(s, "--bg-particle-alpha", 0.5),
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: number[], b: number[], t: number) =>
  [lerp(a[0] ?? 0, b[0] ?? 0, t), lerp(a[1] ?? 0, b[1] ?? 0, t), lerp(a[2] ?? 0, b[2] ?? 0, t)] as [
    number,
    number,
    number,
  ];

/* Ease-in-out cubic: matches the feel of --ease-in-out. */
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Holds the palette currently on screen and blends toward a new target.
 */
export class PaletteBlender {
  current: BackgroundPalette;
  private from: BackgroundPalette;
  private to: BackgroundPalette;
  private startedAt = 0;
  private duration = 0;

  constructor(initial: BackgroundPalette) {
    this.current = initial;
    this.from = initial;
    this.to = initial;
  }

  /**
   * Starts blending to a new palette.
   * @param target - the new theme's palette
   * @param duration - ms (0 = switch instantly)
   */
  blendTo(target: BackgroundPalette, duration = THEME_BLEND_MS) {
    this.from = this.current;
    this.to = target;
    this.startedAt = performance.now();
    this.duration = duration;
    if (duration <= 0) this.current = target;
  }

  /** True while a blend is still running. */
  get isBlending(): boolean {
    return this.duration > 0 && performance.now() - this.startedAt < this.duration;
  }

  /**
   * Advances the blend. Call once per frame.
   * @param now - performance.now()
   */
  update(now: number) {
    if (this.duration <= 0) return;
    const raw = Math.min(1, (now - this.startedAt) / this.duration);
    const t = easeInOut(raw);
    const { from, to } = this;
    this.current = {
      base: lerp3(from.base, to.base, t),
      glowA: lerp3(from.glowA, to.glowA, t),
      glowB: lerp3(from.glowB, to.glowB, t),
      strength: lerp(from.strength, to.strength, t),
      vignette: lerp(from.vignette, to.vignette, t),
      particle: lerp3(from.particle, to.particle, t),
      particleAlpha: lerp(from.particleAlpha, to.particleAlpha, t),
    };
    if (raw >= 1) this.duration = 0;
  }
}
