// Generation limits. In-memory and per instance: a best-effort guard for a
// small public endpoint. Swap the Map for a shared store if traffic grows.

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

const PER_MINUTE = Number(process.env.COMPOSE_PER_MINUTE ?? 6);
const PER_DAY = Number(process.env.COMPOSE_PER_DAY ?? 40);
const GLOBAL_PER_DAY = Number(process.env.COMPOSE_GLOBAL_PER_DAY ?? 2000);
const SHARE_PER_MINUTE = 10;

type Window = { stamps: number[] };
const buckets = new Map<string, Window>();
let globalDay = { start: Date.now(), count: 0 };

function hit(key: string, limit: number, span: number, now: number) {
  const w = buckets.get(key) ?? { stamps: [] };
  w.stamps = w.stamps.filter((t) => now - t < span);
  if (w.stamps.length >= limit) {
    buckets.set(key, w);
    return false;
  }
  w.stamps.push(now);
  buckets.set(key, w);
  return true;
}

export function clientKey(req: Request) {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || req.headers.get("x-real-ip") || "local";
}

// Local development and evals run without limits unless asked for.
const enforced = () => process.env.NODE_ENV === "production" || process.env.COMPOSE_LIMITS === "1";

export function allowGeneration(key: string): boolean {
  if (!enforced()) return true;
  const now = Date.now();
  if (now - globalDay.start > DAY) globalDay = { start: now, count: 0 };
  if (globalDay.count >= GLOBAL_PER_DAY) return false;
  if (!hit(`m:${key}`, PER_MINUTE, MINUTE, now)) return false;
  if (!hit(`d:${key}`, PER_DAY, DAY, now)) return false;
  globalDay.count++;
  if (buckets.size > 50_000) buckets.clear();
  return true;
}

export function allowShare(key: string): boolean {
  if (!enforced()) return true;
  return hit(`s:${key}`, SHARE_PER_MINUTE, MINUTE, Date.now());
}

/** Same-origin check for browser POSTs. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return req.headers.get("sec-fetch-site") === "same-origin";
  try {
    return new URL(origin).host === new URL(req.url).host || new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}
