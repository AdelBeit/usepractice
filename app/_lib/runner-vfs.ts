import type { Loader, Plugin } from "esbuild-wasm";

export const VFS_NAMESPACE = "vfs";
export const EXTERNAL: ReadonlySet<string> = new Set([
  "react",
  "react-dom",
  "react/jsx-runtime",
  "@tanstack/react-query",
  "zustand",
  "@reduxjs/toolkit",
  "react-redux",
  "vitest",
  "@testing-library/react",
  "@testing-library/user-event",
]);
const HELPER_IMPORT = /^(?:@\/app\/_lib|\.\.\/_lib)\/([^/]+)$/;
const EXTENSIONS = [".tsx", ".ts", ".jsx", ".js"];
const LOADERS: Record<string, Loader> = { ".tsx": "tsx", ".ts": "ts", ".jsx": "jsx", ".js": "js", ".json": "json" };

function normalize(path: string) {
  const parts: string[] = [];
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }
  return parts.join("/");
}

function dirname(path: string) {
  const index = path.lastIndexOf("/");
  return index === -1 ? "" : path.slice(0, index);
}

function extensionOf(path: string) {
  const index = path.lastIndexOf(".");
  return index <= path.lastIndexOf("/") ? "" : path.slice(index);
}

function candidates(base: string) {
  return [base, ...EXTENSIONS.map((ext) => base + ext), ...EXTENSIONS.map((ext) => `${base}/index${ext}`)];
}

export function createVfsPlugin(files: Record<string, string>): Plugin {
  return {
    name: "vfs",
    setup(build) {
      build.onResolve({ filter: /.*/ }, (args) => {
        if (EXTERNAL.has(args.path)) return { path: args.path, external: true };
        const helper = HELPER_IMPORT.exec(args.path);
        if (helper) return { path: `../_lib/${helper[1]}`, external: true };

        const isRelative = args.path.startsWith("./") || args.path.startsWith("../");
        if (args.kind === "entry-point" || isRelative) {
          const base = normalize(args.kind === "entry-point" ? args.path : `${dirname(args.importer)}/${args.path}`);
          const found = candidates(base).find((name) => Object.hasOwn(files, name));
          if (found) return { path: found, namespace: VFS_NAMESPACE };
        }
        return { errors: [{ text: `Cannot find module '${args.path}'` }] };
      });

      build.onLoad({ filter: /.*/, namespace: VFS_NAMESPACE }, (args) => ({
        contents: files[args.path],
        loader: LOADERS[extensionOf(args.path)] ?? "text",
      }));
    },
  };
}
