import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // TEMPORARY (7 Dec 2026, his test): mohossy.com shows the countdown. The portfolio page is untouched;
  // delete this rewrite to bring it back.
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/countdown" }], afterFiles: [], fallback: [] };
  },
  async redirects() {
    return [{ source: "/count", destination: "/countdown", permanent: false }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "opengraph.githubassets.com",
      },
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
      },
    ],
  },
};

export default nextConfig;
