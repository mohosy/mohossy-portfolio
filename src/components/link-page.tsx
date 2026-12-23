"use client";

import { useEffect, useRef, useState } from "react";
import { useCountdown } from "@/components/simple-countdown";

const LINKS = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/mohossy/",
    icon: "M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1.1-.4-2.2C2.200 15.600 2.200 15.200 2.200 12s0-3.600.100-4.800c.100-1.200.200-1.800.400-2.200.200-.600.500-1 .900-1.400.400-.400.800-.700 1.400-.900.400-.200 1.100-.400 2.200-.400C8.400 2.200 8.800 2.200 12 2.200Zm0 4.700a5.100 5.100 0 1 0 0 10.200 5.100 5.100 0 0 0 0-10.200Zm0 8.400a3.300 3.300 0 1 1 0-6.600 3.300 3.300 0 0 1 0 6.600Zm5.300-9.800a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400Z",
  },
  {
    name: "TikTok",
    hidden: true, // his TikTok isn't ready yet (22 Dec 2026); delete this line to show the icon again
    href: "https://www.tiktok.com/@mohossy",
    icon: "M16.600 2h-3.400v13.400a2.800 2.800 0 1 1-2.800-2.800c.300 0 .600 0 .800.100V9.200a6.300 6.300 0 1 0 5.400 6.200V8.600a7.700 7.700 0 0 0 4.400 1.400V6.600a4.400 4.400 0 0 1-4.400-4.600Z",
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@mohossy",
    icon: "M23 7.200a3 3 0 0 0-2.100-2.100C19 4.600 12 4.600 12 4.600s-7 0-8.900.500A3 3 0 0 0 1 7.200 31 31 0 0 0 .500 12 31 31 0 0 0 1 16.800a3 3 0 0 0 2.100 2.100c1.900.500 8.900.500 8.900.500s7 0 8.900-.500a3 3 0 0 0 2.100-2.100 31 31 0 0 0 .500-4.800 31 31 0 0 0-.500-4.800ZM9.700 15.200V8.800l5.800 3.200-5.800 3.200Z",
  },
  {
    name: "Email",
    href: "mailto:mohoshirmo@gmail.com",
    icon: "M4.200 4.500h15.600c1 0 1.900.600 2.300 1.500L12 13.100 1.900 6c.400-.900 1.300-1.500 2.300-1.500ZM1.700 8.200l9.700 6.800c.360.250.840.250 1.200 0l9.700-6.800V17a2.500 2.500 0 0 1-2.500 2.500H4.200A2.500 2.500 0 0 1 1.700 17V8.200Z",
  },
];

// The song loop inside borderline.m4a (seconds). The video is cut on the beat at 2/3 s per beat and plays
// a touch slower so its cuts land on the song's beats. Both are made in MohossyYT/linkpage/layouts/.
const SONG = { src: "/links/borderline.m4a", start: 0.26, length: 43.536, firstBeat: 0.3, beat: 0.68025 };
const VIDEO_BEAT = 2 / 3;
const RATE = VIDEO_BEAT / SONG.beat;
const VOLUME = 0.75;
const mod = (a: number, b: number) => ((a % b) + b) % b;

// The music is on by default: it starts by itself where the browser allows that, otherwise with the first
// touch anywhere (iPhones never allow sound before a touch). It also keeps the video on the song's beat.
function useSong(video: React.RefObject<HTMLVideoElement | null>) {
  const [on, setOn] = useState(true);
  const [hint, setHint] = useState(false); // "tap for sound": on, but the browser is still holding the sound back
  const toggle = useRef<() => void>(() => {});

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let ctx: AudioContext | null = null;
    let gain: GainNode | null = null;
    let buffer: AudioBuffer | null = null;
    let loading: Promise<void> | null = null;
    let source: AudioBufferSourceNode | null = null;
    let startedAt = 0;
    let wanted = true; // false once he turned the music off
    let gone = false;
    let madeAt = 0;
    let hintTimer: ReturnType<typeof setTimeout>;

    const isPlaying = () => Boolean(source && wanted && ctx?.state === "running");
    const paint = () => !gone && setOn(wanted);

    const play = () => {
      v.muted = true; // React leaves the attribute out, and autoplay needs it
      v.play().catch(() => {});
    };
    const rewind = () => {
      if (v.readyState > 0) v.currentTime = 0;
      play();
    };
    // Nudge to the nearest beat only, so the first shot always stays first.
    const sync = () => {
      v.playbackRate = RATE;
      if (!ctx || !isPlaying() || v.readyState < 2) return;
      const t = ctx.currentTime - startedAt - (ctx.outputLatency || 0);
      const position = t < SONG.start ? t : SONG.start + mod(t - SONG.start, SONG.length);
      const off = mod((position - SONG.firstBeat) * RATE - v.currentTime + VIDEO_BEAT / 2, VIDEO_BEAT) - VIDEO_BEAT / 2;
      if (Math.abs(off) > 0.07 && v.duration) v.currentTime = mod(v.currentTime + off, v.duration);
    };
    const fade = (to: number, seconds: number) => {
      if (!ctx || !gain) return;
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(to, ctx.currentTime + seconds);
    };
    const setup = () => {
      if (ctx) return ctx;
      const c = new AudioContext();
      ctx = c;
      gain = c.createGain();
      gain.gain.value = 0;
      gain.connect(c.destination);
      c.onstatechange = () => ctx === c && begin();
      return c;
    };
    const drop = () => {
      const old = ctx;
      ctx = gain = source = null;
      old?.close().catch(() => {});
    };
    const showHint = () => !gone && setHint(wanted && !isPlaying() && !document.hidden);
    const load = () => {
      loading ??= fetch(SONG.src)
        .then((r) => {
          if (!r.ok) throw new Error(`song ${r.status}`);
          return r.arrayBuffer();
        })
        .then((data) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(data)) // no real audio before the first touch
        .then((decoded) => {
          buffer = decoded;
        })
        .catch(() => {
          loading = null; // try again on the next tap
        });
      return loading;
    };
    const begin = () => {
      if (gone || !ctx || !gain || !buffer || source || !wanted || ctx.state !== "running") return;
      source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = SONG.start;
      source.loopEnd = SONG.start + SONG.length;
      source.connect(gain);
      source.start(0, SONG.start);
      startedAt = ctx.currentTime - SONG.start;
      rewind(); // song and video start together
      fade(VOLUME, 1.2);
      sync();
      setHint(false);
    };
    // Must run inside the tap itself, or phones keep the sound locked.
    const unlock = () => {
      // iPhone: play even when the ringer switch is on silent
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
      if (session) session.type = "playback";
      // An iPhone can leave audio that was set up or interrupted earlier silent for good: start fresh in this touch.
      if (ctx && ctx.state !== "running" && performance.now() - madeAt > 1500) drop();
      if (!ctx) madeAt = performance.now();
      const c = setup();
      const wake = c.createBufferSource(); // a moment of silence played inside the touch opens the sound
      wake.buffer = c.createBuffer(1, 1, 22050);
      wake.connect(c.destination);
      wake.start();
      c.resume().then(begin, () => {});
      load().then(begin);
      setHint(false);
      clearTimeout(hintTimer);
      hintTimer = setTimeout(showHint, 4000);
    };

    toggle.current = () => {
      if (isPlaying()) {
        wanted = false;
        fade(0, 0.25);
        paint();
        setHint(false);
        return;
      }
      wanted = true;
      paint();
      if (source && ctx?.state === "running") fade(VOLUME, 0.4);
      else unlock();
    };

    const onTap = (e: Event) => {
      if (v.paused) play();
      const target = e.target as Element;
      if (target.closest("[data-music], a")) return;
      if (wanted && !isPlaying()) unlock();
    };
    const onVisible = () => {
      if (!document.hidden) rewind();
      if (!source || !ctx) return;
      if (document.hidden) {
        ctx.suspend();
        return;
      }
      source.stop();
      source = null;
      if (wanted) ctx.resume().then(begin, () => {});
      clearTimeout(hintTimer);
      hintTimer = setTimeout(showHint, 800);
    };
    const onPageShow = (e: PageTransitionEvent) => e.persisted && rewind();

    play();
    v.playbackRate = RATE;
    v.addEventListener("loadeddata", sync);
    // The song waits until the video can play, so the first shot shows up as fast as possible.
    let preloaded = false;
    const preload = () => {
      if (preloaded || gone) return;
      preloaded = true;
      load().then(begin);
      // Some browsers allow sound right away; everywhere else wait for the first touch and say so.
      setup();
      hintTimer = setTimeout(() => {
        if (ctx && ctx.state !== "running") drop();
        showHint();
      }, 900);
    };
    if (v.readyState > 2) preload();
    else v.addEventListener("canplay", preload, { once: true });
    const late = setTimeout(preload, 2500); // low power mode can hold the video back
    const timer = setInterval(() => v.currentTime < 0.35 && sync(), 300);
    document.addEventListener("click", onTap);
    document.addEventListener("touchend", onTap, { passive: true });
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      gone = true;
      clearInterval(timer);
      clearTimeout(hintTimer);
      clearTimeout(late);
      v.removeEventListener("loadeddata", sync);
      v.removeEventListener("canplay", preload);
      document.removeEventListener("click", onTap);
      document.removeEventListener("touchend", onTap);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onPageShow);
      ctx?.close();
    };
  }, [video]);

  return { on, hint, toggle: () => toggle.current() };
}

// mohossy.com: a full-screen video of his life cut to the song, his name, the countdown and his links
// (his pick, "Option 10", 22 Dec 2026). Made for phones; one screen, no scrolling.
export function LinkPage() {
  const { day, text } = useCountdown();
  const video = useRef<HTMLVideoElement>(null);
  const { on, hint, toggle } = useSong(video);

  return (
    <div className="relative mx-auto h-[100svh] w-full max-w-[480px] overflow-hidden bg-[#05080e] text-white antialiased [font-family:-apple-system,BlinkMacSystemFont,'Helvetica_Neue',Helvetica,Arial,sans-serif]">
      <video ref={video} poster="/links/hype-2.jpg" autoPlay muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} className="absolute inset-0 size-full object-cover">
        <source src="/links/hype-2.hevc.mp4" type='video/mp4; codecs="hvc1"' />
        <source src="/links/hype-2.mp4" type="video/mp4" />
      </video>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_48%,rgb(5_8_14/0.8)_100%)]" />

      <button type="button" data-music onClick={toggle} aria-label={on && !hint ? "Turn the music off" : "Turn the music on"} className="record absolute right-3.5 top-[calc(14px+env(safe-area-inset-top))] size-[50px] cursor-pointer touch-manipulation rounded-full" data-playing={on && !hint}>
        <span className={`absolute right-[58px] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-[13px] font-semibold leading-none text-[#111] transition-opacity duration-300 ${hint ? "opacity-100" : "opacity-0"}`} aria-hidden="true">
          tap for sound
        </span>
        <span className="record-disc" />
        <span className="record-shine" />
        <span className="record-off">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9.5v5h3.5L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5" />
          </svg>
        </span>
      </button>

      <div className="absolute inset-x-0 bottom-0 px-[18px] pb-[calc(26px+env(safe-area-inset-bottom))] [@media(max-height:660px)]:pb-4">
        <p className="flex items-baseline justify-between whitespace-nowrap text-[min(3.85vw,15px)] font-medium leading-tight tracking-[-0.01em]">
          <span>something massive happens in</span>
          <span role="timer" aria-label={day === null ? "Countdown" : `${day} days`} className="text-[min(4.35vw,17px)] font-semibold tabular-nums">
            {text || "\u00a0"}
          </span>
        </p>
        <h1 className="-ml-[0.05em] mb-3.5 mt-0.5 whitespace-nowrap text-[min(23.2vw,111px)] font-extrabold leading-none tracking-[-0.065em] [@media(max-height:660px)]:mb-2">Mohossy</h1>
        <nav aria-label="Mohossy's accounts" className="-mx-1 flex justify-between">
          {LINKS.filter((link) => !link.hidden).map(({ name, href, icon }) => (
            <a key={name} href={href} aria-label={name} className="grid h-[52px] w-14 touch-manipulation place-items-center text-white! transition-transform duration-200 active:scale-90">
              <svg viewBox="0 0 24 24" className="size-[33px] fill-current" fillRule="evenodd" aria-hidden="true">
                <path d={icon} />
              </svg>
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
