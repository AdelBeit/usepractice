import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// Version for the editor's type files, cached for a year.
const helpersDir = path.join(process.cwd(), "app", "_lib");
const typesVersion = createHash("sha1")
  .update(fs.readFileSync(path.join(process.cwd(), "yarn.lock")))
  .update(["mock-api.ts", "ApiControls.tsx", "QueryDemo.tsx", "RenderCounter.tsx"].map((name) => fs.readFileSync(path.join(helpersDir, name))).join(""))
  .digest("hex")
  .slice(0, 12);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: { position: "bottom-right" },
  env: { NEXT_PUBLIC_TYPES_VERSION: typesVersion },
  // Only matters if the type routes stop being prerendered, since they read these files from disk.
  outputFileTracingIncludes: {
    "/api/ts-types/lib": ["./node_modules/typescript/lib/lib.*.d.ts"],
    "/api/ts-types/packages": [
      "./node_modules/@types/react/**/*",
      "./node_modules/@types/react-dom/**/*",
      "./node_modules/csstype/**/*",
      "./node_modules/@tanstack/react-query/**/*",
      "./node_modules/@tanstack/query-core/**/*",
      "./app/_lib/{mock-api.ts,ApiControls.tsx,QueryDemo.tsx,RenderCounter.tsx}",
    ],
  },
  async redirects() {
    return [{ source: "/", destination: "/component-practice?set=component-practice", permanent: false }];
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
