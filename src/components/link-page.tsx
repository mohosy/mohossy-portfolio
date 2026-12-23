"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { LinkOpening } from "@/components/link-opening";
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
// The same loop four times in one file, volume and fade-in built in, for browsers inside apps (Instagram, TikTok...):
// those mute or block web audio, but play a normal audio element after a touch.
const LONG_SONG = "/links/borderline-long.m4a";
const inApp = (ua: string) =>
  /Instagram|FBAN|FBAV|Barcelona|musical_ly|Bytedance|TikTok|Snapchat/i.test(ua) || (/iPhone|iPad|iPod/.test(ua) && !/Safari\//.test(ua));
const VIDEO_BEAT = 2 / 3;
const LEAD = 2; // seconds of video before its first beat; they play under the opening. The song starts after them.
const RATE = VIDEO_BEAT / SONG.beat;
const VOLUME = 0.75;
const mod = (a: number, b: number) => ((a % b) + b) % b;

// The page starts muted (his ask): "tap for sound" shows whenever the sound is off, and one tap on it or on the
// record plays the song. "stuck" = the app refused the song even after a tap, so the label offers Safari.
type Sound = "off" | "on" | "stuck";

// It also keeps the video on the song's beat.
function useSong(video: React.RefObject<HTMLVideoElement | null>) {
  const [sound, setSound] = useState<Sound>("off");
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
    let wanted = false; // true from the tap that turns the sound on
    let stuck = false;
    let gone = false;
    let madeAt = 0;
    let giveUp: ReturnType<typeof setTimeout>;
    let fresh = false; // the in-app player was just started: song and video start together once

    const player = inApp(navigator.userAgent) ? new Audio() : null;
    const isPlaying = () => (player ? wanted && !player.paused && player.readyState > 2 : Boolean(source && wanted && ctx?.state === "running"));
    const show = (next: Sound) => {
      if (gone) return;
      wanted = next === "on";
      stuck = next === "stuck";
      setSound(next);
    };

    const play = () => {
      v.muted = true; // React leaves the attribute out, and autoplay needs it
      v.play().catch(() => {});
    };
    const rewind = () => {
      if (v.readyState > 0) v.currentTime = LEAD;
      play();
    };
    // Drift back onto the nearest beat by playing a little faster or slower. Never by jumping: on a phone a jump at the
    // restart is still loading when the next check comes, and the video hangs on its first clip while the song goes on.
    const setRate = (rate: number) => {
      if (Math.abs(v.playbackRate - rate) > 0.001) v.playbackRate = rate;
    };
    const sync = () => {
      if (!isPlaying() || v.readyState < 2 || v.seeking) return setRate(RATE);
      const t = player ? SONG.start + player.currentTime : ctx ? ctx.currentTime - startedAt - (ctx.outputLatency || 0) : 0;
      const position = t < SONG.start ? t : SONG.start + mod(t - SONG.start, SONG.length);
      const off = mod((position - SONG.firstBeat) * RATE - v.currentTime + VIDEO_BEAT / 2, VIDEO_BEAT) - VIDEO_BEAT / 2;
      const correcting = Math.abs(v.playbackRate - RATE) > 0.001;
      setRate(Math.abs(off) > (correcting ? 0.03 : 0.07) ? RATE * (off > 0 ? 1.1 : 0.9) : RATE);
    };
    // The video must always be moving: start it again if the phone paused, ended or dropped it.
    let seenAt = -1;
    let stillFor = 0;
    const keepGoing = () => {
      if (document.hidden) return;
      if (v.ended) v.currentTime = 0;
      if (v.paused || v.ended) play();
      stillFor = v.currentTime === seenAt ? stillFor + 1 : 0;
      seenAt = v.currentTime;
      if (stillFor === 8 && !v.paused && v.readyState > 2) v.currentTime = mod(v.currentTime + 0.05, v.duration || 1); // 2 s frozen with the video there: wake the decoder
      if (stillFor >= 32 && !v.paused && !(v.networkState === v.NETWORK_LOADING && v.readyState < 3)) {
        stillFor = 0; // 8 s frozen and not just a slow download: load it again
        v.load();
        play();
      }
      sync();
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
    // Never look "on" while nothing is audible: go back to "tap for sound" if the song doesn't get going.
    const check = (seconds: number) => {
      clearTimeout(giveUp);
      giveUp = setTimeout(() => {
        if (!wanted || isPlaying() || document.hidden) return;
        player?.pause();
        show("off");
      }, seconds * 1000);
    };
    const startPlayer = () => {
      if (!player) return;
      if (!player.src) player.src = LONG_SONG;
      fresh = true;
      player.play().catch((e: DOMException) => {
        if (!wanted || e.name === "AbortError") return;
        show(e.name === "NotAllowedError" && /iPhone|iPad|iPod/.test(navigator.userAgent) ? "stuck" : "off");
      });
    };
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
    };
    // Must run inside the tap itself, or phones keep the sound locked.
    const unlock = () => {
      // iPhone: play even when the ringer switch is on silent
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
      if (session) session.type = "playback";
      if (player) {
        startPlayer();
        check(10);
        return;
      }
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
      check(10);
    };

    toggle.current = () => {
      if (stuck) {
        show("off");
        window.location.href = `x-safari-${window.location.href}`;
        return;
      }
      if (wanted) {
        show("off");
        clearTimeout(giveUp);
        if (player) player.pause();
        else fade(0, 0.25);
        return;
      }
      show("on");
      if (source && ctx?.state === "running") fade(VOLUME, 0.4);
      else unlock();
    };

    // Low power mode holds the video back until a touch.
    const onTap = () => void (v.paused && play());
    const onVisible = () => {
      if (!document.hidden) rewind();
      if (player) {
        if (document.hidden) return player.pause();
        if (!wanted) return;
        player.currentTime = 0;
        startPlayer();
        check(4);
        return;
      }
      if (!source || !ctx) return;
      if (document.hidden) {
        ctx.suspend();
        return;
      }
      source.stop();
      source = null;
      if (!wanted) return;
      ctx.resume().then(begin, () => {});
      check(1.5);
    };
    const onPageShow = (e: PageTransitionEvent) => e.persisted && rewind();

    if (player) {
      player.loop = true;
      player.preload = "auto";
      player.addEventListener("playing", () => {
        if (gone || !wanted) return player.pause();
        if (fresh && player.currentTime < 0.5) rewind();
        fresh = false;
        sync();
      });
    }

    play();
    v.playbackRate = RATE;
    v.addEventListener("loadeddata", sync);
    // The song loads once the video can play, so the first shot shows up as fast as possible.
    let preloaded = false;
    const preload = () => {
      if (preloaded || gone) return;
      preloaded = true;
      if (!player) void load();
      else if (!player.src) player.src = LONG_SONG;
    };
    if (v.readyState > 2) preload();
    else v.addEventListener("canplay", preload, { once: true });
    const late = setTimeout(preload, 2500); // low power mode can hold the video back
    v.addEventListener("ended", keepGoing);
    const timer = setInterval(keepGoing, 250);
    document.addEventListener("click", onTap);
    document.addEventListener("touchend", onTap, { passive: true });
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      gone = true;
      clearInterval(timer);
      clearTimeout(giveUp);
      clearTimeout(late);
      v.removeEventListener("loadeddata", sync);
      v.removeEventListener("ended", keepGoing);
      v.removeEventListener("canplay", preload);
      document.removeEventListener("click", onTap);
      document.removeEventListener("touchend", onTap);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onPageShow);
      player?.pause();
      ctx?.close();
    };
  }, [video]);

  return { sound, toggle: () => toggle.current() };
}

const UNITS = [
  ["d", "days"],
  ["h", "hours"],
  ["m", "min"],
  ["s", "sec"],
];

// mohossy.com: a full-screen video of his life cut to the song, the countdown, his name and his links
// (his picks, "Option 10" and opening 11, 22 Dec 2026). Made for phones; one screen, no scrolling.
// The data-part names are what the opening moves.
export function LinkPage() {
  const { day, text } = useCountdown();
  const page = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const { sound, toggle } = useSong(video);
  const [opening, setOpening] = useState(true);
  const time = text.split(":");

  return (
    <div ref={page} className="relative mx-auto h-[100svh] w-full max-w-[480px] overflow-hidden bg-[#05080e] text-white antialiased [font-family:-apple-system,BlinkMacSystemFont,'Helvetica_Neue',Helvetica,Arial,sans-serif]">
      <video ref={video} poster="/links/hype-6.jpg" autoPlay muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} className="absolute inset-0 size-full object-cover">
        <source src="/links/hype-6.hevc.mp4" type='video/mp4; codecs="hvc1"' />
        <source src="/links/hype-6.mp4" type="video/mp4" />
      </video>
      <div data-part="shade" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(5_8_14/0.24),transparent_17%,transparent_46%,rgb(5_8_14/0.84)_100%)]" />

      <h1 data-part="name" className="pointer-events-none absolute left-[17px] top-[calc(19px+env(safe-area-inset-top))] text-[31px] font-extrabold leading-tight tracking-[-0.055em]">Mohossy</h1>

      <button type="button" data-part="music" data-music onClick={toggle} aria-label={sound === "on" ? "Turn the music off" : sound === "stuck" ? "Open in Safari for the music" : "Turn the music on"} className="record absolute right-3.5 top-[calc(14px+env(safe-area-inset-top))] size-[50px] cursor-pointer touch-manipulation rounded-full" data-playing={sound === "on"}>
        <span className={`absolute right-[58px] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-[13px] font-semibold leading-none text-[#111] transition-opacity duration-300 ${sound === "on" ? "pointer-events-none opacity-0" : "opacity-100"}`} aria-hidden="true">
          {sound === "stuck" ? "open in Safari" : "tap for sound"}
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
        <p data-part="say" className="-ml-[0.03em] w-max whitespace-nowrap text-[min(6.75vw,32.4px)] font-bold leading-[1.2] tracking-[-0.03em]">something massive happens in</p>
        <div role="timer" aria-label={day === null ? "Countdown" : `${day} days`} className="mb-3 mt-[3px] flex justify-between text-[min(14.6vw,70px)] font-extrabold leading-none tracking-[-0.05em] tabular-nums [@media(max-height:660px)]:mb-1.5">
          {UNITS.map(([unit, name], i) => (
            <Fragment key={unit}>
              {i > 0 && <span data-part="small" className="block -translate-y-[0.06em]">:</span>}
              <span className="block">
                <span data-part={unit} className="-ml-[0.05em] block w-max">{time[i] || "\u00a0"}</span>
                <span data-part="small" className="mt-px block text-[13px] font-semibold leading-[1.3] tracking-[-0.01em]">{name}</span>
              </span>
            </Fragment>
          ))}
        </div>
        <nav data-part="links" aria-label="Mohossy's accounts" className="-mx-1 flex justify-between">
          {LINKS.filter((link) => !link.hidden).map(({ name, href, icon }) => (
            <a key={name} href={href} aria-label={name} className="grid h-[52px] w-14 touch-manipulation place-items-center text-white! transition-transform duration-200 active:scale-90">
              <svg viewBox="0 0 24 24" className="size-[33px] fill-current" fillRule="evenodd" aria-hidden="true">
                <path d={icon} />
              </svg>
            </a>
          ))}
        </nav>
      </div>

      {opening && <LinkOpening day={day} page={page} video={video} onDone={() => setOpening(false)} />}
    </div>
  );
}
