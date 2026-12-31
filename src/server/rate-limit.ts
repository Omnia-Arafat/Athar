/**
 * A small limiter kept in memory: enough to stop a person or a simple script from flooding the form. Each server
 * process counts for itself, so it is a brake and not a wall.
 */
export function createLimiter({
  max,
  windowMs,
  keys = 5000,
}: {
  max: number;
  windowMs: number;
  keys?: number;
}) {
  const hits = new Map<string, number[]>();
  return {
    take(key: string, now = Date.now()): { ok: true } | { ok: false; retryAfter: number } {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (recent.length >= max)
        return { ok: false, retryAfter: Math.max(1, Math.ceil((recent[0]! + windowMs - now) / 1000)) };
      recent.push(now);
      hits.delete(key);
      hits.set(key, recent);
      if (hits.size > keys) hits.delete(hits.keys().next().value!);
      return { ok: true };
    },
  };
}
