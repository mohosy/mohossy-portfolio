import { adminOk, configured, liveNow } from "@/lib/visits";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const k = new URL(req.url).searchParams.get("k") ?? "";
  if (!adminOk(k)) return new Response("Not found", { status: 404 });
  if (!configured) return Response.json({ live: null });
  try { return Response.json({ live: await liveNow() }, { headers: { "Cache-Control": "no-store" } }); }
  catch { return Response.json({ live: null }); }
}
