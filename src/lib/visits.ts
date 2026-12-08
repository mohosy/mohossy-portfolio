// Unique-visitor counting for mohossy.com/admin (Upstash Redis, free plan, REST API: no extra package).
// Each visitor = the anonymous random ID their browser keeps (localStorage), hashed; if a browser can't keep one,
// a hash of IP + browser instead. Nothing raw is stored. One HyperLogLog per UTC hour and one per LA calendar day;
// PFCOUNT over several keys = unique visitors across that whole range.
import { createHash } from "crypto";

const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
export const configured = Boolean(URL_ && TOKEN);

type Cmd = (string | number)[];
export async function pipeline(cmds: Cmd[]): Promise<unknown[]> {
  const r = await fetch(`${URL_}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmds),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`upstash ${r.status}`);
  const j = (await r.json()) as { result?: unknown; error?: string }[];
  return j.map((x) => x.result);
}

const p2 = (n: number) => String(n).padStart(2, "0");
export const hourKey = (ms: number) => {
  const d = new Date(ms);
  return `v:h:${d.getUTCFullYear()}${p2(d.getUTCMonth() + 1)}${p2(d.getUTCDate())}${p2(d.getUTCHours())}`;
};
const laDate = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" });
export const dayKey = (ms: number) => `v:d:${laDate.format(new Date(ms)).replaceAll("-", "")}`;

export const ADMIN_KEY_SHA256 = "09246928977fe49953b7a9723723214b26d9b7248b29da12df1d9575f7f988f6";
export const adminOk = (k: string) => createHash("sha256").update(k).digest("hex") === ADMIN_KEY_SHA256;
export const ADMIN_COOKIE = "mo_admin";
/** the key from the remember-me cookie in a request's Cookie header */
export const cookieKey = (cookieHeader: string | null) => {
  const m = (cookieHeader ?? "").match(new RegExp(`(?:^|;\\s*)${ADMIN_COOKIE}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : "";
};

export function visitorId(device: string | null, ip: string, ua: string) {
  const src = device ? `d|${device}` : `n|${ip}|${ua}`;
  return createHash("sha256").update(`${TOKEN}|${src}`).digest("hex").slice(0, 20);
}

// "live" = a sorted set of visitor -> last heartbeat time. Open pages ping every 20 s while on screen.
const LIVE = "v:live", LIVE_WINDOW = 50e3;

/** kind: "open" (page opened: counts the visit + live), "beat" (still watching), "leave" (tab hidden / closed) */
export async function recordVisit(id: string, kind: "open" | "beat" | "leave", now = Date.now()) {
  if (kind === "leave") { await pipeline([["ZREM", LIVE, id]]); return; }
  const cmds: Cmd[] = [["ZADD", LIVE, now, id]];
  if (kind === "open") {
    const h = hourKey(now), d = dayKey(now);
    cmds.push(["PFADD", h, id], ["EXPIRE", h, 8 * 86400], ["PFADD", d, id], ["PERSIST", d],
      ["ZREMRANGEBYSCORE", LIVE, 0, now - LIVE_WINDOW]);
  }
  await pipeline(cmds);
}

export async function liveNow(now = Date.now()) {
  const [, n] = await pipeline([["ZREMRANGEBYSCORE", LIVE, 0, now - LIVE_WINDOW], ["ZCARD", LIVE]]);
  return Number(n) || 0;
}

export const RANGES = {
  "24h": { label: "Past 24 hours", hours: 24 },
  "3d": { label: "Past 3 days", hours: 72 },
  "7d": { label: "Past 7 days", days: 7 },
  "14d": { label: "Past 14 days", days: 14 },
  "90d": { label: "Past 90 days", days: 90 },
  all: { label: "All time", days: 0 },
} as const;
/** first day of counting (LA): the "All" range starts here. Day keys are kept forever (one ~12 KB key a day). */
const START = Date.UTC(2026, 11, 7, 8); // midnight 7 Dec in LA
export type RangeId = keyof typeof RANGES;

export type Point = { t: number; n: number };
/** unique visitors over the range + one point per hour (24h, 3d) or per LA day (7d, 14d, 90d) */
export async function stats(range: RangeId, now = Date.now()): Promise<{ total: number; points: Point[]; hourly: boolean }> {
  const R = RANGES[range];
  const allDays = Math.floor((now - START) / 86400e3) + 1;
  // "All" shows hourly points until there are 3 days of data (one day as a single dot would be no graph)
  const hourly = "hours" in R || (range === "all" && allDays < 3);
  const step = hourly ? 3600e3 : 86400e3;
  const n = "hours" in R ? R.hours : range !== "all" ? R.days
    : hourly ? Math.max(2, Math.floor((now - START) / 3600e3) + 1) : allDays;
  const ts = Array.from({ length: n }, (_, i) => now - (n - 1 - i) * step);
  const keys = ts.map(hourly ? hourKey : dayKey);
  const res = await pipeline([["PFCOUNT", ...keys], ...keys.map((k) => ["PFCOUNT", k])]);
  const num = (x: unknown) => Number(x) || 0;
  return { total: num(res[0]), points: ts.map((t, i) => ({ t, n: num(res[i + 1]) })), hourly };
}
