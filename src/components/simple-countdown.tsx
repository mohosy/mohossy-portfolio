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

// The live countdown as text, "day:hours:min:sec" ("" until the browser has the time).
export function useCountdown() {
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

  if (now === null) return { day: null, text: "" };
  const end = (LAUNCHED_AT ?? 0) + TOTAL_SECONDS * 1000;
  const clock = dayClock(Math.max(0, Math.ceil((end - now) / 1000)));
  const time = [Math.floor(clock.left / 3600), Math.floor((clock.left % 3600) / 60), clock.left % 60].map(pad).join(":");
  return { day: clock.day, text: `${clock.day}:${time}` };
}

export function RollingText({ text }: { text: string }) {
  return text.split("").map((ch, i, all) => <Roll key={all.length - 1 - i} ch={ch} />);
}

// mohossy.com/countdown: only the countdown, made for a phone (his pick 4 of the options, 7 Dec 2026):
// the whole countdown on one line in the top left (day:hours:min:sec), the rest of the screen white.
export function SimpleCountdown() {
  const { day, text } = useCountdown();

  return (
    <div
      className="min-h-[100svh] select-none bg-white px-[6vw] dark:bg-black dark:text-white pt-[calc(env(safe-area-inset-top)+7vw)] text-black"
      role="timer"
      aria-label={day === null ? "Countdown" : `Day ${day}`}
    >
      <div className="font-mono text-[min(5.6vw,2rem)] font-bold tabular-nums leading-none tracking-[-0.02em]">
        <RollingText text={text} />
      </div>
    </div>
  );
}
