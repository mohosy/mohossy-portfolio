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
