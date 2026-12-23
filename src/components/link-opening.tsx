"use client";

import { useEffect, useRef } from "react";

// The opening of mohossy.com (his pick, "11. The sentence", 22 Dec 2026): a white page where the sentence fills the
// screen line by line, then the page lifts off the video and the day number drops into the countdown.
// A tap skips it, and reduced motion leaves it out. Designed in MohossyYT/linkpage/layouts/site/opening.html.

const OUT = "cubic-bezier(.16,1,.3,1)";
const IO = "cubic-bezier(.7,0,.2,1)";
const SPACING = -0.06; // letter-spacing in em
const READ = 1950; // ms the full sentence stays before the page lifts
const SLOW_VIDEO = 2000; // extra ms it may stay while the video loads

// Sets one line edge to edge, measured by its ink, and returns the height of that ink.
function fit(line: HTMLElement, width: number) {
  const text = line.textContent ?? "";
  const { fontFamily } = getComputedStyle(line);
  const c = document.createElement("canvas").getContext("2d");
  if (!c) return null;
  c.font = `800 100px ${fontFamily}`;
  const all = c.measureText(text);
  const last = c.measureText(text.slice(-1));
  const left = -c.measureText(text[0]).actualBoundingBoxLeft / 100;
  const right = (last.width - last.actualBoundingBoxRight) / 100;
  let size = 100;
  for (let i = 0; i < 4; i++) {
    line.style.fontSize = `${size}px`; // again at the real size: the phone's font changes its spacing with size
    size = width / (line.getBoundingClientRect().width / size - SPACING - left - right);
  }
  const ascent = all.fontBoundingBoxAscent / 100;
  const descent = all.fontBoundingBoxDescent / 100;
  return {
    size,
    left: left * size,
    top: (all.actualBoundingBoxAscent / 100 - ((1 - ascent - descent) / 2 + ascent)) * size,
    height: ((all.actualBoundingBoxAscent + all.actualBoundingBoxDescent) / 100) * size,
  };
}

function layOut(lines: HTMLElement[], W: number, H: number) {
  const top = H * 0.055;
  const room = H * 0.895;
  const width = W - 36;
  const wide = (line: HTMLElement, i: number) => (i === 3 ? width * Math.min(1, (line.textContent ?? "").length / 3) : width);
  let fits = lines.map((line, i) => fit(line, wide(line, i)));
  const total = () => fits.reduce((sum, f) => sum + (f?.height ?? 0), 0);
  const scale = Math.min(1, (room - 36) / total());
  if (scale < 1) fits = lines.map((line, i) => fit(line, wide(line, i) * scale));
  const gap = Math.min(26, (room - total()) / 4);
  let y = top + Math.max(0, (room - total() - gap * 4) / 2);
  lines.forEach((line, i) => {
    const f = fits[i];
    if (!f) return;
    Object.assign(line.style, { fontSize: `${f.size}px`, left: `${18 - f.left}px`, top: `${y + f.top}px`, visibility: "visible" });
    y += f.height + gap;
  });
}

type Props = {
  day: number | null;
  page: React.RefObject<HTMLDivElement | null>;
  video: React.RefObject<HTMLVideoElement | null>;
  onDone: () => void;
};

export function LinkOpening({ day, page, video, onDone }: Props) {
  const cover = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  const ready = day !== null;

  useEffect(() => {
    const root = page.current;
    const v = video.current;
    const box = cover.current;
    if (!ready || !root || !v || !box) return;

    const animations: Animation[] = [];
    const timers: ReturnType<typeof setTimeout>[] = [];
    let videoStarted = false;
    let lifted = false;

    const move = (el: Element | null, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      if (el) animations.push(el.animate(frames, { fill: "both", easing: OUT, ...options }));
    };
    const fade = (el: Element | null, from: number, to: number, duration: number, delay: number) =>
      move(el, [{ opacity: from }, { opacity: to }], { duration, delay });
    const part = (name: string) => root.querySelector<HTMLElement>(`[data-part="${name}"]`);
    const startVideo = () => {
      if (videoStarted) return;
      videoStarted = true;
      if (v.readyState > 0) v.currentTime = 0;
      v.play().catch(() => {});
    };
    const clear = () => {
      timers.forEach(clearTimeout);
      animations.forEach((a) => a.cancel());
      root.removeEventListener("click", finish);
      v.removeEventListener("canplay", lift);
      document.removeEventListener("visibilitychange", begin);
    };
    function finish() {
      clear();
      startVideo();
      done.current();
    }

    // The page lifts off the video, the number flies to its place and the rest of the page comes in.
    function lift() {
      if (lifted || !box) return;
      lifted = true;
      startVideo();
      const [white, sheet] = box.children;
      move(sheet, [{ clipPath: "inset(0 0 0% 0)" }, { clipPath: "inset(0 0 100% 0)" }], { duration: 900, delay: 200, easing: IO });
      fade(part("shade"), 0, 1, 500, 350);

      [...white.children].forEach((line, i) => {
        const target = part("d");
        if (i !== 3 || !target) {
          const away = [{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateY(${i === 4 ? 30 : -26}px)` }];
          move(line, away, { duration: 300, delay: 750 + i * 30, easing: "ease-in" });
          return;
        }
        const a = line.getBoundingClientRect();
        const b = target.getBoundingClientRect();
        const to = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${b.width / a.width},${b.height / a.height})`;
        move(line, [{ transform: "none" }, { transform: to }], { duration: 850, delay: 870, easing: IO });
        move(target, [{ opacity: 0 }, { opacity: 0 }], { duration: 1710, fill: "none" });
        move(line, [{ visibility: "visible" }, { visibility: "hidden" }], { duration: 1, delay: 1720 });
      });

      const rise = (el: Element | null, delay: number) =>
        move(el, [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 650, delay: 1300 + delay });
      rise(part("say"), 0);
      ["h", "m", "s"].forEach((unit, i) => rise(part(unit), 110 + i * 50));
      root!.querySelectorAll("[data-part=small]").forEach((el) => fade(el, 0, 1, 450, 1560));
      rise(part("links"), 220);
      fade(part("name"), 0, 1, 500, 1450);
      fade(part("music"), 0, 1, 500, 1450);
      timers.push(setTimeout(() => (box.style.pointerEvents = "none"), 1500)); // the buttons are there: let taps through
      timers.push(setTimeout(finish, 2200));
    }

    function begin() {
      if (document.hidden || !root || !box) return; // opened in the background: wait until it is on screen
      document.removeEventListener("visibilitychange", begin);
      const sheets = [...box.children].map((sheet) => [...sheet.children] as HTMLElement[]);
      sheets.forEach((lines) => layOut(lines, root.clientWidth, root.clientHeight));
      sheets[1].forEach((line, i) =>
        move(
          line,
          [
            { clipPath: "inset(0 0 100% 0)", transform: "translateY(45%)" },
            { clipPath: "inset(-10% -5% -25% -5%)", transform: "none" },
          ],
          { duration: 800, delay: 60 + i * 130 },
        ),
      );
      timers.push(
        setTimeout(() => {
          if (v!.readyState > 2) return lift();
          v!.addEventListener("canplay", lift, { once: true });
          timers.push(setTimeout(lift, SLOW_VIDEO));
        }, READ),
      );
    }

    const late = getComputedStyle(box).visibility === "hidden"; // .link-opening gave up waiting for this script
    if (late || day < 1 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timers.push(setTimeout(finish));
      return clear;
    }
    box.style.animation = "none";
    root.addEventListener("click", finish);
    document.addEventListener("visibilitychange", begin);
    begin();
    return clear;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once, when the day is known
  }, [ready]);

  const lines = ["something", "massive", "happens in", day ?? "", day === 1 ? "day" : "days"].map((line, i) => (
    <span key={i} className="invisible absolute whitespace-nowrap font-extrabold leading-none tabular-nums" style={{ letterSpacing: `${SPACING}em` }}>
      {line}
    </span>
  ));
  return (
    <div ref={cover} aria-hidden="true" className="link-opening absolute inset-0 z-20 select-none motion-reduce:hidden">
      <div className="absolute inset-0 text-white">{lines}</div>
      <div className="absolute inset-0 bg-white text-[#0b0d12]">{lines}</div>
    </div>
  );
}
