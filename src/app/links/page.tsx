import type { Metadata, Viewport } from "next";
import { LinkPage } from "@/components/link-page";

const title = "Mohossy";
const description = "Something massive is coming. Instagram, TikTok and YouTube: @mohossy";
const images = [{ url: "/images/links/share.jpg", alt: "Mohossy above downtown Los Angeles at night" }];

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "https://mohossy.com", title, description, images },
  twitter: { card: "summary_large_image", title, description, images },
};

export const viewport: Viewport = {
  // the photo runs up under the notch
  viewportFit: "cover",
  themeColor: "#1f2455",
  colorScheme: "dark",
};

export default function LinksPage() {
  return (
    <main id="main-content" className="bg-[#111a2e]">
      <LinkPage />
    </main>
  );
}
