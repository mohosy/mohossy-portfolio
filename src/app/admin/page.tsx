import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { LiveNow } from "@/components/live-now";
import { ADMIN_COOKIE, RANGES, adminOk, configured, stats, type Point, type RangeId } from "@/lib/visits";

// Private dashboard. The secret link /admin?k=... remembers the device (cookie, via /admin/login); after that plain
// /admin opens there. Everyone else gets 404. Only the key's SHA-256 is in the code (lib/visits).

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  colorScheme: "light dark",
};

const tz = "America/Los_Angeles";
const fmtHour = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric" });
const fmtDay = new Intl.DateTimeFormat("en-US", { timeZone: tz, month: "short", day: "numeric" });
const fmtDayHour = new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short", hour: "numeric" });

function Chart({ points, hourly, range }: { points: Point[]; hourly: boolean; range: RangeId }) {
  const W = 340, H = 180, L = 28, R = 6, T = 10, B = 24;
  const max = Math.max(1, ...points.map((p) => p.n));
  const top = max <= 4 ? 4 : Math.ceil(max / 4) * 4;
  const x = (i: number) => L + (i * (W - L - R)) / Math.max(1, points.length - 1);
  const y = (n: number) => T + (H - T - B) * (1 - n / top);
  const line = points.map((p, i) => `${x(i).toFixed(1)},${y(p.n).toFixed(1)}`).join(" ");
  const area = `${x(0)},${y(0)} ${line} ${x(points.length - 1)},${y(0)}`;
  const ticks = 4;
  const label = (t: number) => (range === "24h" ? fmtHour.format(t) : hourly ? fmtDayHour.format(t) : fmtDay.format(t));
  const xi = [...new Set([0, Math.round((points.length - 1) / 2), points.length - 1])];
  const anchor = (i: number) => (i === 0 ? "start" : i === points.length - 1 ? "end" : "middle");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Unique visitors over time">
      {Array.from({ length: ticks + 1 }, (_, k) => {
        const v = (top * k) / ticks;
        return (
          <g key={k}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="stroke-black/10 dark:stroke-white/15" strokeWidth={0.6} />
            <text x={L - 5} y={y(v) + 3} textAnchor="end" className="fill-black/45 dark:fill-white/50" fontSize={8}>
              {Number.isInteger(v) ? v : ""}
            </text>
          </g>
        );
      })}
      <polygon points={area} className="fill-black/[0.06] dark:fill-white/10" />
      <polyline points={line} fill="none" className="stroke-black dark:stroke-white" strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />
      {points.length <= 31 &&
        points.map((p, i) => <circle key={i} cx={x(i)} cy={y(p.n)} r={1.8} className="fill-black dark:fill-white" />)}
      {xi.map((i, k) => (
        <text key={k} x={x(i)} y={H - 8} textAnchor={anchor(i)} className="fill-black/45 dark:fill-white/50" fontSize={8}>
          {label(points[i].t)}
        </text>
      ))}
    </svg>
  );
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ k?: string; r?: string }> }) {
  const { k, r = "7d" } = await searchParams;
  if (k) {
    if (!adminOk(k)) notFound();
    redirect(`/admin/login?k=${encodeURIComponent(k)}&r=${encodeURIComponent(r)}`);
  }
  if (!adminOk((await cookies()).get(ADMIN_COOKIE)?.value ?? "")) notFound();
  const range: RangeId = r in RANGES ? (r as RangeId) : "7d";

  let data: Awaited<ReturnType<typeof stats>> | null = null;
  let error = "";
  if (!configured) error = "Database not connected yet.";
  else {
    try { data = await stats(range); } catch { error = "Couldn't reach the database. Refresh in a minute."; }
  }

  return (
    <main className="min-h-[100svh] bg-white px-[6vw] pb-12 pt-[calc(env(safe-area-inset-top)+7vw)] text-black dark:bg-black dark:text-white">
      <div className="mx-auto max-w-xl font-mono">
        <p className="text-[13px] uppercase tracking-[0.08em] text-black/50 dark:text-white/50">mohossy.com · unique visitors</p>

        <LiveNow />

        <nav className="mt-8 flex flex-wrap gap-2">
          {(Object.keys(RANGES) as RangeId[]).map((id) => (
            <Link
              key={id}
              prefetch={false}
              href={`/admin?r=${id}`}
              className={`rounded-full border px-3 py-1.5 text-[13px] tabular-nums ${
                id === range
                  ? "border-black bg-black !text-white dark:border-white dark:bg-white dark:!text-black"
                  : "border-black/15 !text-black/70 dark:border-white/20 dark:!text-white/70"
              }`}
            >
              {id === "all" ? "All" : id}
            </Link>
          ))}
        </nav>

        {error ? (
          <p className="mt-10 text-[15px] text-black/60 dark:text-white/60">{error}</p>
        ) : data ? (
          <>
            <p className="mt-8 text-[min(14vw,4.5rem)] font-bold leading-none tabular-nums tracking-[-0.03em]">{data.total.toLocaleString("en-US")}</p>
            <p className="mt-2 text-[14px] text-black/55 dark:text-white/55">
              {RANGES[range].label} · {data.hourly ? "per hour" : "per day"} below
            </p>
            <div className="mt-8">
              <Chart points={data.points} hourly={data.hourly} range={range} />
            </div>
            <p className="mt-6 text-[12px] leading-relaxed text-black/40 dark:text-white/40">
              One person = one phone/browser, counted once per range (an app’s in-app browser and Safari count as two). Times in LA. Started counting 7 Dec 2026.
            </p>
          </>
        ) : null}
      </div>
    </main>
  );
}
