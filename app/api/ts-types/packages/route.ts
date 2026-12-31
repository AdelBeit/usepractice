import fs from "node:fs";
import path from "node:path";
import { SET_IDS } from "../../../_lib/problem-set";

const ROOT = process.cwd();
const PACKAGES = [
  "@types/react",
  "@types/react-dom",
  "csstype",
  "@tanstack/react-query",
  "@tanstack/query-core",
  "zustand",
  "@reduxjs/toolkit",
  "react-redux",
  // Redux Toolkit's own types import these.
  "redux",
  "redux-thunk",
  "reselect",
  "immer",
  "@testing-library/react",
  "@testing-library/user-event",
  "@testing-library/dom",
  "@types/aria-query",
  "pretty-format",
  "@vitest/expect",
  "@vitest/spy",
  "@vitest/utils",
  "@vitest/pretty-format",
  "@types/chai",
  "@types/deep-eql",
  "assertion-error",
  "@standard-schema/spec",
  "tinyrainbow",
];
// `query` is Redux Toolkit's data fetching add-on, which problems can't import.
const SKIPPED_DIRS = new Set(["legacy", "src", "ts5.0", "codemods", "query"]);
// Redux Toolkit's types import this one, which is not a `.d.ts` file.
const EXTRA_FILES = new Set(["uncheckedindexed.ts"]);
const HELPERS_DIR = path.join(ROOT, "app", "_lib");
const HELPERS = ["mock-api.ts", "ApiControls.tsx", "QueryDemo.tsx", "RenderCounter.tsx"];

function collect(dir: string, files: Record<string, string>) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const names = new Set(entries.map((entry) => entry.name));
  // TypeScript picks the `.d.mts` file when a package has both.
  const isTypes = (name: string) => name.endsWith(".d.mts") || (name.endsWith(".d.ts") && !names.has(name.replace(/\.d\.ts$/, ".d.mts")));
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRS.has(entry.name)) collect(full, files);
    } else if (isTypes(entry.name) || EXTRA_FILES.has(entry.name) || entry.name === "package.json") {
      files["/" + path.relative(ROOT, full).split(path.sep).join("/")] = fs.readFileSync(full, "utf8");
    }
  }
}

export async function GET() {
  const files: Record<string, string> = {};
  for (const name of PACKAGES) collect(path.join(ROOT, "node_modules", name), files);
  for (const name of HELPERS) {
    const text = fs.readFileSync(path.join(HELPERS_DIR, name), "utf8");
    // A problem imports these as `../_lib/*`, relative to its set's folder in the worker.
    for (const set of SET_IDS) files[`/${set}/_lib/${name}`] = text;
  }
  files["/node_modules/vitest/index.d.ts"] = fs.readFileSync(path.join(HELPERS_DIR, "vitest-types.d.ts"), "utf8");
  // `?v=` changes with the installed packages, so the long cache is never stale.
  const cache = process.env.NODE_ENV === "production" ? "public, max-age=31536000, immutable" : "no-cache";
  return Response.json(files, { headers: { "Cache-Control": cache } });
}
