/**
 * LIVE BACKGROUND — PARTICLES (Canvas 2D).
 *
 * A sparse layer of tiny dots that drift along a noise "flow field", part
 * gently around the mouse, and — in the HERO only — connect with hairlines
 * when close to each other (constellation effect) that fade out as you scroll.
 *
 * HOW TO CHANGE
 *  • How many particles: PARTICLES_DESKTOP / PARTICLES_MOBILE (spec 60–90 / 30).
 *  • Drift speed: FLOW_SPEED.        • Mouse push: CURSOR_RADIUS / CURSOR_FORCE.
 *  • Constellation line length: LINK_DISTANCE.  • Dot size: the `size` range in reset().
 */
import { createNoise2D } from "./noise";

export const PARTICLES_DESKTOP = 80;
export const PARTICLES_MOBILE = 30;

/* Pixels per frame (at 60fps) that particles drift along the flow field. */
const FLOW_SPEED = 0.22;
/* Zoom of the flow field: smaller = broader, smoother currents. */
const FIELD_SCALE = 0.0016;
/* How fast the flow field itself changes over time. */
const FIELD_DRIFT = 0.025;
/* Particles part around the cursor within this radius (spec: 120px). */
const CURSOR_RADIUS = 120;
const CURSOR_FORCE = 1.6;
/* How quickly velocity eases toward its target (lower = smoother, lazier). */
const VELOCITY_EASE = 0.06;
/* Max distance (px) for two particles to be joined by a line in the HERO. */
const LINK_DISTANCE = 120;
/* Max opacity of constellation lines (multiplied by particle alpha). */
const LINK_ALPHA = 0.32;

export type Pointer = { x: number; y: number; active: boolean };

/**
 * The particle system. Data is kept in flat typed arrays for speed.
 */
export class ParticleField {
  private count = 0;
  private x = new Float32Array(0);
  private y = new Float32Array(0);
  private vx = new Float32Array(0);
  private vy = new Float32Array(0);
  private size = new Float32Array(0);
  private alpha = new Float32Array(0);
  private width = 0;
  private height = 0;
  private noise = createNoise2D(11);

  /**
   * @param count - number of particles
   * @param width - viewport width in CSS px
   * @param height - viewport height in CSS px
   */
  constructor(count: number, width: number, height: number) {
    this.resize(count, width, height);
  }

  /** Changes viewport size and/or particle count (keeps existing particles). */
  resize(count: number, width: number, height: number) {
    const old = { x: this.x, y: this.y, n: this.count };
    this.width = width;
    this.height = height;
    this.count = count;
    this.x = new Float32Array(count);
    this.y = new Float32Array(count);
    this.vx = new Float32Array(count);
    this.vy = new Float32Array(count);
    this.size = new Float32Array(count);
    this.alpha = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      this.reset(i);
      // Keep old positions where possible so a resize doesn't "jump".
      if (i < old.n) {
        this.x[i] = Math.min(old.x[i] ?? 0, width);
        this.y[i] = Math.min(old.y[i] ?? 0, height);
      }
    }
  }

  /** Gives particle `i` a random position, size and brightness. */
  private reset(i: number) {
    this.x[i] = Math.random() * this.width;
    this.y[i] = Math.random() * this.height;
    this.vx[i] = 0;
    this.vy[i] = 0;
    this.size[i] = 0.6 + Math.random() * 1.1; // radius 0.6–1.7px
    this.alpha[i] = 0.35 + Math.random() * 0.65; // varied brightness
  }

  /**
   * Moves every particle one step.
   * @param step - frame-time multiplier (1 = one 60fps frame)
   * @param time - seconds since start (moves the flow field)
   * @param pointer - mouse position; particles part around it
   */
  update(step: number, time: number, pointer: Pointer) {
    const { x, y, vx, vy, width, height, noise } = this;
    const r2 = CURSOR_RADIUS * CURSOR_RADIUS;
    const ease = 1 - Math.pow(1 - VELOCITY_EASE, step);

    for (let i = 0; i < this.count; i++) {
      const px = x[i] ?? 0;
      const py = y[i] ?? 0;

      /* ---- Flow field: direction from noise at this position ---- */
      const angle =
        noise(px * FIELD_SCALE + time * FIELD_DRIFT, py * FIELD_SCALE - time * FIELD_DRIFT * 0.7) *
        Math.PI *
        2;
      let tx = Math.cos(angle) * FLOW_SPEED;
      let ty = Math.sin(angle) * FLOW_SPEED;

      /* ---- Cursor: push away, stronger the closer it is ---- */
      if (pointer.active) {
        const dx = px - pointer.x;
        const dy = py - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < r2 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const falloff = 1 - d / CURSOR_RADIUS;
          const push = falloff * falloff * CURSOR_FORCE;
          tx += (dx / d) * push;
          ty += (dy / d) * push;
        }
      }

      /* ---- Ease velocity toward the target (no jerks, no bounce) ---- */
      const nvx = (vx[i] ?? 0) + (tx - (vx[i] ?? 0)) * ease;
      const nvy = (vy[i] ?? 0) + (ty - (vy[i] ?? 0)) * ease;
      vx[i] = nvx;
      vy[i] = nvy;
      let nx = px + nvx * step;
      let ny = py + nvy * step;

      /* ---- Wrap around the screen edges ---- */
      if (nx < -10) nx = width + 10;
      else if (nx > width + 10) nx = -10;
      if (ny < -10) ny = height + 10;
      else if (ny > height + 10) ny = -10;
      x[i] = nx;
      y[i] = ny;
    }
  }

  /**
   * Draws all particles (and constellation lines when `linkStrength` > 0).
   * @param ctx - 2D context (already scaled for devicePixelRatio)
   * @param rgb - particle color, 0–1 each
   * @param maxAlpha - overall opacity from the theme
   * @param linkStrength - 0…1, how visible the HERO constellation lines are
   */
  draw(
    ctx: CanvasRenderingContext2D,
    rgb: [number, number, number],
    maxAlpha: number,
    linkStrength: number,
  ) {
    const { x, y, size, alpha } = this;
    const color = `rgb(${Math.round(rgb[0] * 255)} ${Math.round(rgb[1] * 255)} ${Math.round(rgb[2] * 255)})`;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;

    /* ===================== CONSTELLATION LINES (HERO only) ===================== */
    if (linkStrength > 0.01) {
      ctx.lineWidth = 0.6;
      const max2 = LINK_DISTANCE * LINK_DISTANCE;
      for (let i = 0; i < this.count; i++) {
        const xi = x[i] ?? 0;
        const yi = y[i] ?? 0;
        for (let j = i + 1; j < this.count; j++) {
          const dx = xi - (x[j] ?? 0);
          const dy = yi - (y[j] ?? 0);
          const d2 = dx * dx + dy * dy;
          if (d2 > max2) continue;
          const closeness = 1 - Math.sqrt(d2) / LINK_DISTANCE;
          ctx.globalAlpha = closeness * LINK_ALPHA * maxAlpha * linkStrength;
          ctx.beginPath();
          ctx.moveTo(xi, yi);
          ctx.lineTo(x[j] ?? 0, y[j] ?? 0);
          ctx.stroke();
        }
      }
    }

    /* ===================== DOTS ===================== */
    for (let i = 0; i < this.count; i++) {
      ctx.globalAlpha = (alpha[i] ?? 0.5) * maxAlpha;
      ctx.beginPath();
      ctx.arc(x[i] ?? 0, y[i] ?? 0, size[i] ?? 1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
