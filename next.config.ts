import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// Version for the editor's type files, cached for a year.
const helpersDir = path.join(process.cwd(), "app", "_lib");
const typesVersion = createHash("sha1")
  .update(fs.readFileSync(path.join(process.cwd(), "yarn.lock")))
  .update(fs.readFileSync(path.join(process.cwd(), "app", "api", "ts-types", "packages", "route.ts")))
  .update(["mock-api.ts", "ApiControls.tsx", "QueryDemo.tsx", "RenderCounter.tsx"].map((name) => fs.readFileSync(path.join(helpersDir, name))).join(""))
  .digest("hex")
  .slice(0, 12);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: { position: "bottom-right" },
  env: { NEXT_PUBLIC_TYPES_VERSION: typesVersion },
  async redirects() {
    return [
      { source: "/", destination: "/components", permanent: false },
      { source: "/component-practice/:path*", destination: "/components/:path*", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/((?!warmup$).*)",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
      {
        source: "/warmup",
        headers: [{ key: "X-Content-Type-Options", value: "nosniff" }],
      },
      {
        source: "/warmup.js",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600" }],
      },
    ];
  },
  turbopack: {
    resolveAlias: {
      module: { browser: "./empty-module.ts" },
    },
  },
};

export default nextConfig;
