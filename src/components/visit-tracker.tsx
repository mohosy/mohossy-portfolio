"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Counts visits for mohossy.com/admin. Each browser keeps one anonymous random ID (no name, no cookie banner needed),
// so the same phone counts once even when it switches Wi-Fi / cell data. While the page is on screen it pings every
// 20 s so admin can show who is on the site right now. The admin page itself is not counted.
function deviceId() {
  try {
    let id = localStorage.getItem("mv_id");
    if (!id) { id = crypto.randomUUID(); localStorage.setItem("mv_id", id); }
    return id;
  } catch { return null; }
}

export function VisitTracker() {
  const path = usePathname();
  useEffect(() => {
    if (path?.startsWith("/admin")) return;
    const id = deviceId();
    const send = (kind: "open" | "beat" | "leave") => {
      const body = JSON.stringify({ id, kind });
      if (kind === "leave" && navigator.sendBeacon) navigator.sendBeacon("/api/hit", new Blob([body], { type: "application/json" }));
      else fetch("/api/hit", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
    };
    send("open");
    let timer = setInterval(() => send("beat"), 20e3);
    const vis = () => {
      clearInterval(timer);
      if (document.visibilityState === "visible") { send("beat"); timer = setInterval(() => send("beat"), 20e3); }
      else send("leave");
    };
    document.addEventListener("visibilitychange", vis);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", vis); };
  }, [path]);
  return null;
}
