"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** counts this visit for mohossy.com/admin (once per page; the admin page itself is not counted) */
export function VisitTracker() {
  const path = usePathname();
  useEffect(() => {
    if (path?.startsWith("/admin")) return;
    fetch("/api/hit", { method: "POST", keepalive: true }).catch(() => {});
  }, [path]);
  return null;
}
