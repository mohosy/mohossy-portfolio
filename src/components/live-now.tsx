"use client";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const STAR = "M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z";

/** a little gold sparkle burst, replayed on every check (re-mounted with a new key) */
function Sparkle() {
  const bits = Array.from({ length: 7 }, (_, i) => (i / 7) * Math.PI * 2 + 0.3);
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden>
      <motion.svg viewBox="0 0 24 24" className="absolute inset-0 h-full w-full fill-amber-400"
        initial={{ scale: 0.2, rotate: -60, opacity: 0.4 }}
        animate={{ scale: [0.2, 1.25, 1], rotate: [-60, 15, 0], opacity: [0.4, 1, 0.55] }}
        transition={{ duration: 0.7, ease: "easeOut" }}>
        <path d={STAR} />
      </motion.svg>
      {bits.map((a, i) => (
        <motion.svg key={i} viewBox="0 0 24 24" className="absolute left-1/2 top-1/2 -ml-[4px] -mt-[4px] h-2 w-2 fill-amber-300"
          initial={{ x: 0, y: 0, scale: 0.9, opacity: 1 }}
          animate={{ x: Math.cos(a) * (13 + (i % 3) * 4), y: Math.sin(a) * (13 + (i % 3) * 4), scale: 0, opacity: 0, rotate: 120 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>
          <path d={STAR} />
        </motion.svg>
      ))}
    </span>
  );
}

/** "● 3 on the site right now", re-checked every 2 s while the admin page is on screen (sparkle = it just checked) */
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
      <span className="text-[15px] tabular-nums">
        <b className="font-bold">{n ?? "–"}</b> on the site right now
      </span>
      <span className="relative ml-auto h-4 w-4">{tick > 0 && <Sparkle key={tick} />}</span>
    </div>
  );
}
