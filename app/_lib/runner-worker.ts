import * as Comlink from "comlink";
import type * as EsbuildBrowser from "esbuild-wasm/esm/browser.js";
import { guardLoops } from "./guard-loops";
import type { BuildResult, FileMap } from "./runner-types";
import { createVfsPlugin, VFS_NAMESPACE } from "./runner-vfs";

type Esbuild = typeof EsbuildBrowser;

let esbuild: Promise<Esbuild> | undefined;

function load() {
  esbuild ??= (async () => {
    const esbuildModule = await import("esbuild-wasm/esm/browser.js");
    await esbuildModule.initialize({ wasmURL: new URL("esbuild-wasm/esbuild.wasm", import.meta.url).href, worker: false });
    return esbuildModule;
  })();
  esbuild.catch(() => {
    esbuild = undefined;
  });
  return esbuild;
}

function describe(message: { text: string; location: { file: string; line: number; column: number } | null }) {
  const where = message.location ? `${message.location.file.replace(`${VFS_NAMESPACE}:`, "")}:${message.location.line}:${message.location.column}: ` : "";
  return `${where}ERROR: ${message.text}`;
}

async function build(files: FileMap, entry: string): Promise<BuildResult> {
  const { build: runBuild } = await load();
  try {
    const result = await runBuild({
      entryPoints: [entry],
      bundle: true,
      write: false,
      format: "cjs",
      jsx: "automatic",
      target: "es2020",
      logLevel: "silent",
      plugins: [createVfsPlugin(files)],
    });
    return { ok: true, text: guardLoops(result.outputFiles[0].text) };
  } catch (error) {
    const failures = (error as { errors?: Parameters<typeof describe>[0][] }).errors;
    return { ok: false, errors: failures?.length ? failures.map(describe) : [String(error)] };
  }
}

const api = {
  async init() {
    await load();
  },
  build,
};

export type RunnerApi = typeof api;

Comlink.expose(api);
