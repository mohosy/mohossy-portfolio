"use client";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

/** "● 3 on the site right now", re-checked every 2 s while the admin page is on screen (a shimmer sweeps the text on every check) */
export function LiveNow() {
  const [n, setN] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let stop = false;
    const load = () =>
      fetch("/api/live", { cache: "no-store" })
        .then((r) => r.json())
        .then((j: { live: number | null }) => { if (!stop) { setN(j.live); setTick((t) => t + 1); } })
        .catch(() => {});
    load();
    const t = setInterval(() => { if (document.visibilityState === "visible") load(); }, 2e3);
    return () => { stop = true; clearInterval(t); };
  }, []);
  return (
    <div className="mt-6 flex items-center gap-3 rounded-2xl border border-black/10 px-4 py-3 dark:border-white/15">
      <span className="relative flex h-2.5 w-2.5">
        {n ? <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-60" /> : null}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${n ? "bg-green-500" : "bg-black/25 dark:bg-white/30"}`} />
      </span>
      <motion.span
        key={tick}
        className="bg-clip-text text-[15px] tabular-nums text-transparent [--fg:#000] [--shine:#c4c4c4] dark:[--fg:#fff] dark:[--shine:#5c5c5c]"
        style={{
          backgroundImage: "linear-gradient(100deg, var(--fg) 38%, var(--shine) 50%, var(--fg) 62%)",
          backgroundSize: "250% 100%",
          WebkitBackgroundClip: "text",
        }}
        initial={{ backgroundPosition: "100% 0" }}
        animate={{ backgroundPosition: "0% 0" }}
        transition={{ duration: 0.9, ease: "easeInOut" }}
      >
        <b className="font-bold">{n ?? "–"}</b> on the site right now
      </motion.span>
    </div>
  );
}
