// In-memory limits: fine for one warm instance. Serverless can run several
// instances (each with its own memory), so under real traffic move this to
// Upstash/Redis. See README.
const PER_IP_LIMIT = 20;
const WINDOW_MS = 60 * 60 * 1000;
const DAILY_CAP = Number(process.env.DAILY_CAP) || 500;

const hits = new Map(); // ip -> timestamps within the last hour
let day = "";
let dayCount = 0;

/** Returns null if allowed (and records the hit), else "ip" or "daily". */
export function checkLimit(ip, now = Date.now()) {
  const today = new Date(now).toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    dayCount = 0;
  }
  if (dayCount >= DAILY_CAP) return "daily";

  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= PER_IP_LIMIT) {
    hits.set(ip, recent);
    return "ip";
  }
  recent.push(now);
  hits.set(ip, recent);
  dayCount++;

  if (hits.size > 5000) {
    for (const [k, ts] of hits) if (!ts.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  }
  return null;
}
