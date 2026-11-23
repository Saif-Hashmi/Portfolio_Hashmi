/**
 * LIVE BACKGROUND — FOG RENDERER (WebGL via `ogl`, ~10 kB).
 *
 * Draws the shader from shaders.ts onto a full-screen canvas.
 * The fog is very soft, so it's rendered at HALF resolution and scaled up by
 * the browser — it looks identical but costs ~4× less GPU work.
 *
 * Returns null if WebGL isn't available; the CSS gradient fallback
 * (BackgroundFallback.tsx) then stays visible instead.
 *
 * PERFORMANCE — start-up is split into small steps so it never freezes the
 * page (Lighthouse "Total Blocking Time"): create the WebGL context → pause →
 * compile the shader IN THE BACKGROUND (KHR_parallel_shader_compile) while
 * the page stays responsive → pause → build the program (now instant, the
 * browser cached the compiled shader).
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
 * Lets the browser handle clicks, scrolling and painting before we continue.
 * @param ms - how long to wait (0 = just "take turns")
 */
export function yieldToMain(ms = 0): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/* ===================== FOG — BACKGROUND SHADER COMPILE ===================== */
/**
 * Compiles the shaders without blocking the page, so that ogl's own
 * (blocking) compile afterwards is a cache hit and takes ~1 ms.
 * If the browser lacks KHR_parallel_shader_compile this does nothing and
 * ogl simply compiles the normal way.
 * @param gl - the WebGL context
 * @param isCancelled - returns true if the background was removed meanwhile
 */
async function precompileInBackground(gl: WebGLRenderingContext | WebGL2RenderingContext, isCancelled: () => boolean) {
  const ext = gl.getExtension("KHR_parallel_shader_compile");
  if (!ext) return;

  const vs = gl.createShader(gl.VERTEX_SHADER);
  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return;
  gl.shaderSource(vs, vertexShader);
  gl.shaderSource(fs, fragmentShader);
  gl.compileShader(vs);
  gl.compileShader(fs);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  // Check about once a frame until the GPU says "done" (never blocks).
  const deadline = performance.now() + 5000;
  while (!gl.getProgramParameter(program, ext.COMPLETION_STATUS_KHR) && !isCancelled() && performance.now() < deadline) {
    await yieldToMain(16);
  }

  gl.deleteProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
}

/**
 * Creates the fog renderer on a canvas, in small non-blocking steps.
 * @param canvas - the <canvas> to draw into
 * @param isCancelled - returns true if the background was removed meanwhile
 * @returns a Fog controller, or null if WebGL can't start (or was cancelled)
 */
export async function createFog(canvas: HTMLCanvasElement, isCancelled: () => boolean): Promise<Fog | null> {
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
  const loseContext = () => gl.getExtension("WEBGL_lose_context")?.loseContext();

  // Step 2: compile in the background, with pauses before and after.
  await yieldToMain();
  await precompileInBackground(gl, isCancelled);
  await yieldToMain();
  if (isCancelled()) {
    loseContext();
    return null;
  }

  // Step 3: build the program (instant now — the shader is cached).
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
      loseContext();
    },
  };
}
