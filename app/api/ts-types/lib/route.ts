import fs from "node:fs";
import path from "node:path";

const LIB_DIR = path.join(process.cwd(), "node_modules", "typescript", "lib");
const ROOTS = ["lib.esnext.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"];

function collect(name: string, files: Record<string, string>) {
  if (name in files) return;
  const text = fs.readFileSync(path.join(LIB_DIR, name), "utf8");
  files[name] = text;
  for (const [, lib] of text.matchAll(/\/\/\/\s*<reference\s+lib="([^"]+)"\s*\/>/g)) {
    collect(`lib.${lib.toLowerCase()}.d.ts`, files);
  }
}

export async function GET() {
  const files: Record<string, string> = {};
  for (const name of ROOTS) collect(name, files);
  // `?v=` changes with the installed packages, so the long cache is never stale.
  const cache = process.env.NODE_ENV === "production" ? "public, max-age=31536000, immutable" : "no-cache";
  return Response.json(files, { headers: { "Cache-Control": cache } });
}
