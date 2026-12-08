import { configured, recordVisit, visitorId } from "@/lib/visits";

export const dynamic = "force-dynamic";
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|monitor/i;
const ID = /^[A-Za-z0-9-]{8,64}$/;

export async function POST(req: Request) {
  const ua = req.headers.get("user-agent") ?? "";
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "";
  if (configured && ua && !BOT.test(ua)) {
    try {
      const b = (await req.json().catch(() => ({}))) as { id?: unknown; kind?: unknown };
      const device = typeof b.id === "string" && ID.test(b.id) ? b.id : null;
      const kind = b.kind === "beat" || b.kind === "leave" ? b.kind : "open";
      await recordVisit(visitorId(device, ip, ua), kind);
    } catch { /* never break the page over a counter */ }
  }
  return new Response(null, { status: 204 });
}
