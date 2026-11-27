import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Old static homepage. Uncomment to switch back.
  // async rewrites() {
  //   return {
  //     beforeFiles: [{ source: "/", destination: "/portfolio.html" }],
  //   };
  // },
};

export default nextConfig;