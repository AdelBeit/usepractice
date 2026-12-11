import fs from "node:fs";
import path from "node:path";
import { SET_IDS } from "../../../_lib/problem-set";

const ROOT = process.cwd();
const PACKAGES = ["@types/react", "@types/react-dom", "csstype", "@tanstack/react-query", "@tanstack/query-core"];
const SKIPPED_DIRS = new Set(["legacy", "src", "ts5.0", "codemods"]);
const HELPERS_DIR = path.join(ROOT, "app", "_lib");
const HELPERS = ["mock-api.ts", "ApiControls.tsx", "QueryDemo.tsx", "RenderCounter.tsx"];

function collect(dir: string, files: Record<string, string>) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRS.has(entry.name)) collect(full, files);
    } else if (entry.name.endsWith(".d.ts") || entry.name === "package.json") {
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
  // `?v=` changes with the installed packages, so the long cache is never stale.
  const cache = process.env.NODE_ENV === "production" ? "public, max-age=31536000, immutable" : "no-cache";
  return Response.json(files, { headers: { "Cache-Control": cache } });
}
