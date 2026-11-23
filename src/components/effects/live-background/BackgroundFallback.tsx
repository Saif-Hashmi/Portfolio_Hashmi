/**
 * LIVE BACKGROUND — CSS FALLBACK.
 *
 * A static two-glow radial gradient, rendered on the server so it's there from
 * the very first paint. The WebGL fog fades in on top of it once loaded.
 * If WebGL isn't available, this is what visitors see (it looks like a still
 * frame of the fog).
 *
 * Colors come from the same CSS tokens as the shader (--bg-fog-*), so it
 * always matches the current theme.
 */
export function BackgroundFallback() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-20"
      style={{
        background: [
          // Glow A — top right (amber / peach)
          "radial-gradient(60% 55% at 82% 14%, rgb(var(--bg-fog-glow-a) / calc(var(--bg-fog-strength) * 0.9)), transparent 70%)",
          // Glow B — bottom left (indigo / stone)
          "radial-gradient(55% 55% at 16% 84%, rgb(var(--bg-fog-glow-b) / calc(var(--bg-fog-strength) * 0.8)), transparent 70%)",
          "rgb(var(--bg-fog-base))",
        ].join(", "),
      }}
    />
  );
}
