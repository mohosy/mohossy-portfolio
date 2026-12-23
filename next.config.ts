import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // mohossy.com shows the link page (/links). The portfolio page (src/app/page.tsx) is untouched;
  // delete this rewrite to bring it back.
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/links" }], afterFiles: [], fallback: [] };
  },
  async redirects() {
    return [{ source: "/count", destination: "/countdown", permanent: false }];
  },
  // the home page's video and song: give a changed file a new name, phones keep them for a month
  async headers() {
    return [{ source: "/links/:file(.+\\.(?:mp4|m4a|jpg))", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] }];
  },
  images: {
    qualities: [75, 90],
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
