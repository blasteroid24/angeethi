import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static site: `pnpm build` emits ./out, deployable to any static host.
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
