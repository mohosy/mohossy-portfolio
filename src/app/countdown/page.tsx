import type { Metadata, Viewport } from "next";
import { SimpleCountdown } from "@/components/simple-countdown";

export const metadata: Metadata = {
  title: "Countdown",
  alternates: {
    canonical: "/countdown",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function CountdownPage() {
  return (
    <main id="main-content" className="bg-white text-black">
      <SimpleCountdown />
    </main>
  );
}
