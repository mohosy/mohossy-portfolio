"use client";

import { useEffect, useState } from "react";
import { LAUNCHED_AT, TOTAL_SECONDS, dayClock } from "@/components/thousand-day-countdown";

const pad = (n: number) => String(n).padStart(2, "0");

// mohossy.com/countdown: only the countdown, made for a phone (his pick 4 of the options, 7 Dec 2026):
// the time left in today top left, the day number heavy in the top right, the rest of the screen white.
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
      className="flex min-h-[100svh] select-none items-start justify-between bg-white px-[6vw] pt-[calc(env(safe-area-inset-top)+7vw)] text-black"
      role="timer"
      aria-label={clock ? `Day ${clock.day}` : "Countdown"}
    >
      <div className="pt-[1.2vw] font-mono text-[min(5.6vw,1.6rem)] font-semibold tabular-nums leading-none">{time}</div>
      <div
        className="text-[min(19vw,7rem)] font-black leading-[0.8] tracking-[-0.06em]"
        style={{ fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}
      >
        {clock ? clock.day : ""}
      </div>
    </div>
  );
}
