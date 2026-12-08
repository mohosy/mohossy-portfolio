"use client";

import { useEffect, useState } from "react";
import { LAUNCHED_AT, TOTAL_SECONDS, dayClock } from "@/components/thousand-day-countdown";

const pad = (n: number) => String(n).padStart(2, "0");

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
      className="min-h-[100svh] select-none bg-white px-[6vw] pt-[calc(env(safe-area-inset-top)+7vw)] text-black"
      role="timer"
      aria-label={clock ? `Day ${clock.day}` : "Countdown"}
    >
      <div className="font-mono text-[min(8.4vw,3rem)] font-bold tabular-nums leading-none tracking-[-0.02em]">
        {clock ? `${clock.day}:${time}` : ""}
      </div>
    </div>
  );
}
