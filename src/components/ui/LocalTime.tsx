/**
 * LOCAL TIME — the live clock showing the time in Lahore (Asia/Karachi).
 * Used in the HERO bottom row, CONTACT and FOOTER.
 *
 * The server can't know the "current" time for every visitor, so the first
 * render shows "--:--" and the real time fills in right after the page loads
 * (no hydration mismatch). It then updates every few seconds.
 *
 * HOW TO CHANGE: time zone → site.ts → location.timeZone.
 */
"use client";

import { useEffect, useState } from "react";
import { site } from "@/config/site";

/* Formats "14:05" in the configured time zone (24-hour clock). */
const formatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: site.location.timeZone,
});

/**
 * LocalTime
 * @param withZone - also show "GMT+5" after the time
 */
export function LocalTime({ withZone = true }: { withZone?: boolean }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const update = () => setTime(formatter.format(new Date()));
    update();
    const id = window.setInterval(update, 5_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <time className="tabular-nums" aria-label={time ? `Local time in ${site.location.city}: ${time}` : undefined}>
      {time ?? "--:--"}
      {withZone && <span className="text-fg-secondary"> GMT+5</span>}
    </time>
  );
}
