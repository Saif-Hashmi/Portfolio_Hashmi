/**
 * LIVE BACKGROUND — FOG RENDERER (WebGL via `ogl`, ~10 kB).
 *
 * Draws the shader from shaders.ts onto a full-screen canvas.
 * The fog is very soft, so it's rendered at HALF resolution and scaled up by
 * the browser — it looks identical but costs ~4× less GPU work.
 *
 * Returns null if WebGL isn't available; the CSS gradient fallback
 * (BackgroundFallback.tsx) then stays visible instead.
 */
import { Mesh, Program, Renderer, Triangle } from "ogl";
import { fragmentShader, vertexShader } from "./shaders";
import type { BackgroundPalette } from "./theme-colors";

/* Pixel-density cap (spec: devicePixelRatio ≤ 1.5) and the half-res factor. */
const MAX_DPR = 1.5;
const FOG_RESOLUTION = 0.5;

export type Fog = {
  /** Resize to the viewport (CSS px). */
  resize: (width: number, height: number) => void;
  /** Draw one frame. */
  render: (timeSeconds: number, palette: BackgroundPalette) => void;
  /** Free GPU resources. */
  destroy: () => void;
};

/**
 * Creates the fog renderer on a canvas.
 * @param canvas - the <canvas> to draw into
 * @returns a Fog controller, or null if WebGL can't start
 */
export function createFog(canvas: HTMLCanvasElement): Fog | null {
  let renderer: Renderer;
  try {
    renderer = new Renderer({
      canvas,
      dpr: Math.min(window.devicePixelRatio || 1, MAX_DPR) * FOG_RESOLUTION,
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: "low-power",
    });
    if (!renderer.gl) return null;
  } catch {
    return null; // No WebGL → CSS fallback.
  }

  const gl = renderer.gl;
  const geometry = new Triangle(gl);
  const program = new Program(gl, {
    vertex: vertexShader,
    fragment: fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uResolution: { value: [1, 1] },
      uBase: { value: [0, 0, 0] },
      uGlowA: { value: [0, 0, 0] },
      uGlowB: { value: [0, 0, 0] },
      uStrength: { value: 0.2 },
      uVignette: { value: 1 },
    },
  });
  const mesh = new Mesh(gl, { geometry, program });

  // ogl sets inline width/height in px; we want the canvas to fill its parent.
  const fill = () => {
    canvas.style.width = "100%";
    canvas.style.height = "100%";
  };

  return {
    resize(width, height) {
      renderer.setSize(width, height);
      fill();
      program.uniforms.uResolution!.value = [width, height];
    },
    render(time, palette) {
      const u = program.uniforms;
      u.uTime!.value = time;
      u.uBase!.value = palette.base;
      u.uGlowA!.value = palette.glowA;
      u.uGlowB!.value = palette.glowB;
      u.uStrength!.value = palette.strength;
      u.uVignette!.value = palette.vignette;
      renderer.render({ scene: mesh });
    },
    destroy() {
      geometry.remove();
      program.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
