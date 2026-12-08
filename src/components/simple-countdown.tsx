"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { LAUNCHED_AT, TOTAL_SECONDS, dayClock } from "@/components/thousand-day-countdown";

const pad = (n: number) => String(n).padStart(2, "0");

// One character of the countdown. When it changes, the old digit drops down and out and the new one
// comes in from above (it counts down, so the numbers fall).
function Roll({ ch }: { ch: string }) {
  if (ch === ":") return <span className="inline-block">:</span>;
  return (
    <span className="relative inline-block overflow-hidden align-top">
      <span className="invisible">0</span>
      <AnimatePresence initial={false}>
        <motion.span
          key={ch}
          className="absolute inset-0 text-center"
          initial={{ y: "-100%" }}
          animate={{ y: "0%", transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } }}
          exit={{ y: "100%", transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } }}
        >
          {ch}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

// mohossy.com/countdown: only the countdown, made for a phone (his pick 4 of the options, 7 Dec 2026):
// the whole countdown on one line in the top left (day:hours:min:sec), the rest of the screen white.
export function SimpleCountdown() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      setNow(Date.now());
      timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    };
    tick();
    return () => clearTimeout(timer);
  }, []);

  const end = (LAUNCHED_AT ?? 0) + TOTAL_SECONDS * 1000;
  const left = now === null ? null : Math.max(0, Math.ceil((end - now) / 1000));
  const clock = left === null ? null : dayClock(left);
  const time = clock
    ? `${pad(Math.floor(clock.left / 3600))}:${pad(Math.floor((clock.left % 3600) / 60))}:${pad(clock.left % 60)}`
    : "";

  return (
    <div
      className="min-h-[100svh] select-none bg-white px-[6vw] dark:bg-black dark:text-white pt-[calc(env(safe-area-inset-top)+7vw)] text-black"
      role="timer"
      aria-label={clock ? `Day ${clock.day}` : "Countdown"}
    >
      <div className="font-mono text-[min(5.6vw,2rem)] font-bold tabular-nums leading-none tracking-[-0.02em]">
        {clock
          ? `${clock.day}:${time}`.split("").map((ch, i, all) => <Roll key={all.length - 1 - i} ch={ch} />)
          : ""}
      </div>
    </div>
  );
}
