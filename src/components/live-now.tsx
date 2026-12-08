"use client";
import { useEffect, useState } from "react";

/** "● 3 on the site right now", refreshed every 10 s while the admin page is open */
export function LiveNow({ k }: { k: string }) {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    let stop = false;
    const load = () =>
      fetch(`/api/live?k=${encodeURIComponent(k)}`, { cache: "no-store" })
        .then((r) => r.json())
        .then((j: { live: number | null }) => { if (!stop) setN(j.live); })
        .catch(() => {});
    load();
    const t = setInterval(() => { if (document.visibilityState === "visible") load(); }, 10e3);
    return () => { stop = true; clearInterval(t); };
  }, [k]);
  return (
    <div className="mt-6 flex items-center gap-3 rounded-2xl border border-black/10 px-4 py-3 dark:border-white/15">
      <span className="relative flex h-2.5 w-2.5">
        {n ? <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-60" /> : null}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${n ? "bg-green-500" : "bg-black/25 dark:bg-white/30"}`} />
      </span>
      <span className="text-[15px] tabular-nums">
        <b className="font-bold">{n ?? "–"}</b> on the site right now
      </span>
    </div>
  );
}
