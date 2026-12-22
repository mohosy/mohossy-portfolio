import type { Metadata, Viewport } from "next";
import { LinkPage } from "@/components/link-page";

const title = "Mohossy";
const description = "Something massive is coming. Instagram, TikTok and YouTube: @mohossy";
const images = [{ url: "/images/links/la-night-2.jpg", alt: "Mohossy above downtown Los Angeles at night" }];

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "https://mohossy.com", title, description, images },
  twitter: { card: "summary_large_image", title, description, images },
};

export const viewport: Viewport = {
  // the banner runs up under the notch; colours follow the phone's light / dark setting
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  colorScheme: "light dark",
};

export default function LinksPage() {
  return (
    <main id="main-content" className="bg-white dark:bg-black">
      <LinkPage />
    </main>
  );
}
