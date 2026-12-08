"use client";

import localFont from "next/font/local";
import { useEffect, useState } from "react";
import { LAUNCHED_AT, TOTAL_SECONDS, dayClock } from "@/components/thousand-day-countdown";

const minecraft = localFont({
  src: "../fonts/Minecraft.ttf",
  display: "block",
});

const pad = (n: number) => String(n).padStart(2, "0");

// mohossy.com/countdown: only the countdown, made for a phone. The big number is the day you're in
// (same day count as /count and the videos) and the clock under it is the time left in that day.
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

  return (
    <div
      className={`${minecraft.className} flex min-h-[100svh] select-none flex-col items-center justify-center px-[6vw] pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] tabular-nums`}
      role="timer"
      aria-label={clock ? `Day ${clock.day}` : "Countdown"}
    >
      <div className="text-[min(40vw,46svh,22rem)] leading-none">{clock ? clock.day : " "}</div>
      <div className="mt-[min(5vw,3rem)] text-[min(11vw,6svh,4.5rem)] leading-none text-neutral-500">
        {clock
          ? `${pad(Math.floor(clock.left / 3600))}:${pad(Math.floor((clock.left % 3600) / 60))}:${pad(clock.left % 60)}`
          : " "}
      </div>
    </div>
  );
}
