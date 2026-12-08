import { ADMIN_COOKIE, adminOk } from "@/lib/visits";

// The secret link (/admin?k=...) sends here once: this device gets a cookie, then plain /admin opens on it.
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const k = url.searchParams.get("k") ?? "";
  if (!adminOk(k)) return new Response("Not found", { status: 404 });
  const r = url.searchParams.get("r");
  const res = new Response(null, { status: 303, headers: { Location: r ? `/admin?r=${encodeURIComponent(r)}` : "/admin" } });
  res.headers.append("Set-Cookie", `${ADMIN_COOKIE}=${encodeURIComponent(k)}; Path=/; Max-Age=${400 * 86400}; HttpOnly; Secure; SameSite=Lax`);
  return res;
}
