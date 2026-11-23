/**
 * LIVE BACKGROUND — the slow, living texture behind the whole site.
 *
 * Two stacked full-screen canvases, fixed behind all content:
 *   1. fog       — WebGL shader: soft animated noise gradient (fog.ts + shaders.ts)
 *   2. particles — Canvas 2D: drifting dots + HERO constellation (particles.ts)
 *
 * It starts only when the browser is idle after the first paint, so it never
 * delays the hero text (LCP). Until then — or if WebGL is missing — the CSS
 * gradient in BackgroundFallback.tsx is what you see.
 *
 * HOW TO CHANGE THE BACKGROUND
 *  • Colors / glow strength / particle opacity → CSS tokens --bg-fog-* and
 *    --bg-particle* in src/styles/globals.css (separately for each theme).
 *  • Fog speed / shape → shaders.ts.   • Particle count, speed, cursor push → particles.ts.
 *  • Turn it off → remove <LiveBackground /> from src/components/layout/ClientEffects.tsx.
 */
"use client";

import { useEffect, useRef } from "react";
import { startLiveBackground } from "./engine";

/** LiveBackground — decorative, hidden from screen readers, never blocks clicks. */
export function LiveBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const fogRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const fogCanvas = fogRef.current;
    const particleCanvas = particlesRef.current;
    if (!container || !fogCanvas || !particleCanvas) return;

    let cleanup: (() => void) | undefined;
    const init = () => {
      cleanup = startLiveBackground({ container, fogCanvas, particleCanvas });
    };

    // Lazy-init: wait until the browser is idle (fallback: short timeout).
    const hasIdle = typeof window.requestIdleCallback === "function";
    const handle = hasIdle ? window.requestIdleCallback(init, { timeout: 1500 }) : window.setTimeout(init, 300);

    return () => {
      if (hasIdle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      cleanup?.();
    };
  }, []);

  // Canvases start invisible and fade in over 1.2s once the first frame is drawn.
  const canvasClass =
    "absolute inset-0 h-full w-full opacity-0 transition-opacity duration-[1200ms] ease-(--ease-out)";

  return (
    <div ref={containerRef} data-site-bg aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <canvas ref={fogRef} className={canvasClass} />
      <canvas ref={particlesRef} className={canvasClass} />
    </div>
  );
}
