"use client";

import Image from "next/image";
import { RollingText, useCountdown } from "@/components/simple-countdown";

const LINKS = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/mohossy/",
    icon: "M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1.1-.4-2.2C2.200 15.600 2.200 15.200 2.200 12s0-3.600.100-4.800c.100-1.200.200-1.800.400-2.200.200-.600.500-1 .900-1.400.400-.400.800-.700 1.400-.900.400-.200 1.100-.400 2.200-.400C8.400 2.200 8.800 2.200 12 2.200Zm0 4.700a5.100 5.100 0 1 0 0 10.200 5.100 5.100 0 0 0 0-10.200Zm0 8.400a3.300 3.300 0 1 1 0-6.600 3.300 3.300 0 0 1 0 6.600Zm5.300-9.800a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400Z",
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@mohossy",
    icon: "M16.600 2h-3.400v13.400a2.800 2.800 0 1 1-2.800-2.800c.300 0 .600 0 .800.100V9.200a6.300 6.300 0 1 0 5.400 6.200V8.600a7.700 7.700 0 0 0 4.400 1.400V6.600a4.400 4.400 0 0 1-4.400-4.600Z",
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@mohossy",
    icon: "M23 7.200a3 3 0 0 0-2.100-2.100C19 4.600 12 4.600 12 4.600s-7 0-8.900.500A3 3 0 0 0 1 7.200 31 31 0 0 0 .500 12 31 31 0 0 0 1 16.800a3 3 0 0 0 2.100 2.100c1.900.500 8.900.500 8.900.500s7 0 8.900-.500a3 3 0 0 0 2.100-2.100 31 31 0 0 0 .500-4.800 31 31 0 0 0-.500-4.800ZM9.700 15.200V8.800l5.800 3.200-5.800 3.200Z",
  },
];

// mohossy.com: banner, profile pic, countdown and his three accounts. Made for phones, and sized so
// everything fits on one screen without scrolling.
export function LinkPage() {
  const { day, text } = useCountdown();

  return (
    <div className="mx-auto min-h-[100svh] w-full max-w-[480px] bg-white pb-[calc(env(safe-area-inset-bottom)+16px)] text-center font-['Helvetica_Neue',Helvetica,Arial,sans-serif] text-black dark:bg-black dark:text-white">
      <div className="relative h-[clamp(150px,38svh,400px)] w-full [@media(max-height:640px)]:h-[27svh]">
        <Image src="/images/links/la-night-2.jpg" alt="Mohossy above downtown Los Angeles at night" fill priority sizes="(max-width: 480px) 100vw, 480px" className="object-cover object-[50%_15%] [@media(max-height:640px)]:object-[50%_47%]" />
      </div>

      <Image
        src="/images/links/profile.jpg"
        alt="Mohossy"
        width={104}
        height={104}
        priority
        className="relative mx-auto -mt-[52px] size-[104px] rounded-full border-4 border-white object-cover dark:border-black"
      />
      <h1 className="mt-2 text-[26px] font-bold leading-tight tracking-[-0.02em]">Mohossy</h1>

      <p className="mt-4 [@media(max-height:640px)]:mt-2.5 text-[15px] leading-tight">something massive happens in</p>
      <div
        role="timer"
        aria-label={day === null ? "Countdown" : `${day} days`}
        className="mt-1.5 h-[1em] select-none whitespace-nowrap font-mono text-[min(11.5vw,55px)] font-bold tabular-nums leading-none tracking-[-0.03em]"
      >
        <RollingText text={text} />
      </div>

      <nav aria-label="Mohossy's accounts" className="mt-6 [@media(max-height:640px)]:mt-5 flex flex-col gap-2.5 px-5">
        {LINKS.map(({ name, href, icon }) => (
          <a
            key={name}
            href={href}
            className="relative flex h-[56px] touch-manipulation items-center justify-center rounded-2xl bg-black text-[17px] font-bold text-white! transition-transform duration-150 active:scale-[0.97] dark:bg-white dark:text-black! [@media(max-height:640px)]:h-[50px]"
          >
            <svg viewBox="0 0 24 24" className="absolute left-5 size-6 fill-current" fillRule="evenodd" aria-hidden="true">
              <path d={icon} />
            </svg>
            {name}
          </a>
        ))}
      </nav>
    </div>
  );
}
