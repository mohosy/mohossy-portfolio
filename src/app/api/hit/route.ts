import { configured, recordVisit } from "@/lib/visits";

export const dynamic = "force-dynamic";
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|monitor/i;

export async function POST(req: Request) {
  const ua = req.headers.get("user-agent") ?? "";
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "";
  if (configured && ua && !BOT.test(ua)) {
    try { await recordVisit(ip, ua); } catch { /* never break the page over a counter */ }
  }
  return new Response(null, { status: 204 });
}
