/**
 * LIVE BACKGROUND — ENGINE (the animation loop that ties everything together).
 *
 * Runs the WebGL fog + the particle canvas, and enforces the performance rules:
 *   • max 60 fps (frames are skipped on 120/144 Hz screens)
 *   • devicePixelRatio capped at 1.5
 *   • pauses when the tab is hidden (visibilitychange)
 *   • pauses when the background is off-screen (IntersectionObserver)
 *   • prefers-reduced-motion → draws ONE still frame, no loop
 *   • theme change → colors blend over 600 ms
 *   • < 1024px wide → 30 particles instead of 80
 *
 * Started by LiveBackground.tsx after the page has finished its first paint.
 * The particles start right away; the WebGL fog is prepared in small
 * background steps (see fog.ts) and fades in a moment later, so start-up
 * never freezes the page.
 */
import { createFog, yieldToMain, type Fog } from "./fog";
import { ParticleField, PARTICLES_DESKTOP, PARTICLES_MOBILE, type Pointer } from "./particles";
import { PaletteBlender, readPalette } from "./theme-colors";

/* Frame budget for the 60 fps cap (a little slack so 60 Hz screens never skip). */
const MIN_FRAME_MS = 1000 / 60 - 2;
const MAX_DPR = 1.5;

type EngineOptions = {
  container: HTMLElement;
  fogCanvas: HTMLCanvasElement;
  particleCanvas: HTMLCanvasElement;
};

/**
 * Starts the live background.
 * @returns a cleanup function that stops everything and frees resources
 */
export function startLiveBackground({ container, fogCanvas, particleCanvas }: EngineOptions): () => void {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = particleCanvas.getContext("2d");
  let fog: Fog | null = null; // set once the WebGL fog has finished starting (see GO below)
  let disposed = false;
  const palette = new PaletteBlender(readPalette());
  const pointer: Pointer = { x: -9999, y: -9999, active: false };

  let width = window.innerWidth;
  let height = window.innerHeight;
  let field: ParticleField | null = null;
  let heroFactor = 1; // 1 at the top of the HERO → 0 once scrolled past it
  let elapsed = 0; // animation clock in seconds (doesn't advance while paused)
  let raf = 0;
  let lastFrame = 0;
  let running = false;
  let tabVisible = !document.hidden;
  let onScreen = true;
  let framesSinceHeroCheck = 0;

  /* ===================== SIZE ===================== */
  const particleCount = () => (window.innerWidth < 1024 ? PARTICLES_MOBILE : PARTICLES_DESKTOP);

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    particleCanvas.width = Math.round(width * dpr);
    particleCanvas.height = Math.round(height * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    fog?.resize(width, height);
    if (field) field.resize(particleCount(), width, height);
    else field = new ParticleField(particleCount(), width, height);
  };

  /* ===================== HERO CONSTELLATION FADE ===================== */
  const updateHeroFactor = () => {
    const hero = document.getElementById("top");
    if (!hero) {
      heroFactor = 0; // pages without a hero (case studies, 404) → no lines
      return;
    }
    const fadeDistance = Math.max(hero.offsetHeight * 0.7, 1);
    heroFactor = Math.min(1, Math.max(0, 1 - window.scrollY / fadeDistance));
  };

  /* ===================== DRAW ONE FRAME ===================== */
  const drawFrame = (stepFrames: number) => {
    palette.update(performance.now());
    const colors = palette.current;
    fog?.render(elapsed, colors);
    if (ctx && field) {
      field.update(stepFrames, elapsed, pointer);
      // Fewer particles on small screens → skip constellation lines there.
      const links = width >= 1024 ? heroFactor : 0;
      field.draw(ctx, colors.particle, colors.particleAlpha, links);
    }
  };

  /* ===================== LOOP (60 fps cap) ===================== */
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const delta = now - lastFrame;
    if (delta < MIN_FRAME_MS) return; // cap at 60 fps
    lastFrame = now;
    // Every ~20 frames, re-check the HERO (the page may have changed without a scroll).
    if (++framesSinceHeroCheck >= 20) {
      framesSinceHeroCheck = 0;
      updateHeroFactor();
    }
    const clamped = Math.min(delta, 50); // after a hiccup, don't "teleport"
    elapsed += clamped / 1000;
    drawFrame(clamped / (1000 / 60));
  };

  const start = () => {
    if (running || reduceMotion || !tabVisible || !onScreen) return;
    running = true;
    lastFrame = performance.now();
    raf = requestAnimationFrame(loop);
  };

  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  /** Redraws a still frame (used while paused or with reduced motion). */
  const drawStill = () => {
    if (!running) drawFrame(0);
  };

  /* ===================== EVENT LISTENERS ===================== */
  const onResize = () => {
    resize();
    drawStill();
  };
  const onScroll = () => {
    updateHeroFactor();
    if (reduceMotion) drawStill();
  };
  const onPointerMove = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  };
  const onPointerLeave = () => {
    pointer.active = false;
  };
  const onVisibility = () => {
    tabVisible = !document.hidden;
    if (tabVisible) start();
    else stop();
  };

  // Pause when the background isn't on screen (e.g. hidden by a full-screen overlay).
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry?.isIntersecting ?? true;
    if (onScreen) start();
    else stop();
  });
  io.observe(container);

  // Theme switch: <html data-theme> changes → blend colors (instant with reduced motion).
  const themeObserver = new MutationObserver(() => {
    palette.blendTo(readPalette(), reduceMotion || !running ? 0 : undefined);
    drawStill();
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onPointerLeave);
  document.addEventListener("visibilitychange", onVisibility);

  /* ===================== GO ===================== */
  resize();
  updateHeroFactor();
  drawFrame(0); // first frame immediately (this is the only frame with reduced motion)
  start();

  // Fade the particles in once there's something drawn.
  requestAnimationFrame(() => {
    particleCanvas.style.opacity = "1";
  });

  /* ===================== FOG — STARTS IN THE BACKGROUND =====================
     Until it's ready (or if WebGL is missing) the CSS gradient in
     BackgroundFallback.tsx shows through, so there's never a blank screen. */
  void (async () => {
    await yieldToMain();
    const ready = await createFog(fogCanvas, () => disposed);
    if (disposed) {
      ready?.destroy();
      return;
    }
    if (!ready) {
      fogCanvas.style.display = "none"; // No WebGL → keep the CSS fallback.
      return;
    }
    fog = ready;
    fog.resize(width, height);
    drawStill(); // paint it now if the loop is paused (reduced motion, hidden tab)
    requestAnimationFrame(() => {
      fogCanvas.style.opacity = "1";
    });
  })();

  /* ===================== CLEANUP ===================== */
  return () => {
    disposed = true;
    stop();
    io.disconnect();
    themeObserver.disconnect();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointermove", onPointerMove);
    document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    document.removeEventListener("visibilitychange", onVisibility);
    fog?.destroy();
  };
}
