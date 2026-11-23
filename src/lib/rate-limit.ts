/**
 * CONTACT — RATE LIMIT (stops one visitor from flooding your inbox).
 *
 * Each IP address may send at most LIMIT messages per WINDOW (5 per hour).
 *
 * Two storage options, picked automatically:
 *  • UPSTASH (recommended in production): if UPSTASH_REDIS_REST_URL and
 *    UPSTASH_REDIS_REST_TOKEN are set, the count lives in Upstash Redis, so it
 *    is shared by every Vercel server instance. Uses Upstash's REST API with
 *    plain fetch(), so no extra package is needed.
 *  • IN-MEMORY (default): a simple Map in the server's memory. Fine for a
 *    personal site, but each server instance keeps its own count and it
 *    resets when the server restarts.
 * If Upstash is configured but unreachable, it quietly falls back to memory.
 *
 * HOW TO CHANGE: edit LIMIT / WINDOW_SECONDS below.
 */
import "server-only";

/* ===================== RATE LIMIT — SETTINGS ===================== */
/** Max messages per IP inside one window. */
const LIMIT = 5;
/** Window length in seconds (3600 = 1 hour). */
const WINDOW_SECONDS = 60 * 60;

export type RateLimitResult = {
  /** true = this request may go through. */
  ok: boolean;
  /** Seconds until the visitor may try again (only meaningful when ok = false). */
  retryAfter: number;
};

/* ===================== RATE LIMIT — IN-MEMORY STORE ===================== */
type Bucket = { count: number; resetAt: number };
const memory = new Map<string, Bucket>();

/**
 * Counts one hit for `key` in server memory.
 * @param key - usually the visitor's IP address
 * @returns whether the hit is allowed and how long until the window resets
 */
function hitMemory(key: string): RateLimitResult {
  const now = Date.now();

  // Housekeeping: drop expired entries so the Map can't grow forever.
  if (memory.size > 1000) {
    for (const [k, b] of memory) if (b.resetAt <= now) memory.delete(k);
  }

  const bucket = memory.get(key);
  if (!bucket || bucket.resetAt <= now) {
    memory.set(key, { count: 1, resetAt: now + WINDOW_SECONDS * 1000 });
    return { ok: true, retryAfter: 0 };
  }
  bucket.count += 1;
  return { ok: bucket.count <= LIMIT, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
}

/* ===================== RATE LIMIT — UPSTASH STORE ===================== */
type UpstashReply = Array<{ result?: number; error?: string }>;

/**
 * Counts one hit for `key` in Upstash Redis (INCR + set expiry on first hit).
 * @returns the result, or null if Upstash isn't configured or failed
 */
async function hitUpstash(key: string): Promise<RateLimitResult | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const redisKey = `contact-rl:${key}`;
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify([
        ["INCR", redisKey],
        ["EXPIRE", redisKey, String(WINDOW_SECONDS), "NX"], // only sets the timer on the first hit
        ["TTL", redisKey],
      ]),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const [incr, , ttl] = (await res.json()) as UpstashReply;
    if (typeof incr?.result !== "number") return null;
    return { ok: incr.result <= LIMIT, retryAfter: Math.max(0, ttl?.result ?? WINDOW_SECONDS) };
  } catch {
    return null;
  }
}

/**
 * rateLimit — records one contact-form send for this visitor.
 * @param key - the visitor's IP address
 * @returns { ok, retryAfter }
 */
export async function rateLimit(key: string): Promise<RateLimitResult> {
  return (await hitUpstash(key)) ?? hitMemory(key);
}
