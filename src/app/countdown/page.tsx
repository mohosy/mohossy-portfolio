import type { Metadata, Viewport } from "next";
import { SimpleCountdown } from "@/components/simple-countdown";

export const metadata: Metadata = {
  title: "Countdown",
  alternates: {
    canonical: "/countdown",
  },
};

export const viewport: Viewport = {
  // follows the phone's light / dark setting
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  colorScheme: "light dark",
};

export default function CountdownPage() {
  return (
    <main id="main-content" className="bg-white text-black dark:bg-black dark:text-white">
      <SimpleCountdown />
    </main>
  );
}
