import * as Comlink from "comlink";
import type * as EsbuildBrowser from "esbuild-wasm/esm/browser.js";
import { guardLoops } from "./guard-loops";
import type { BuildResult, FileMap, SplitFiles } from "./runner-types";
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

const TARGET = "es2020";
const OUT_DIR = "/out/";
const DYNAMIC_IMPORT = /\bimport\s*\(/;

// Puts every file behind an `import()` in an output file of its own. esbuild only splits ES modules, so each output is converted afterwards.
async function buildSplit({ build: runBuild, transform }: Esbuild, options: EsbuildBrowser.BuildOptions) {
  const { outputFiles, metafile } = await runBuild({ ...options, write: false, metafile: true, format: "esm", splitting: true, outdir: OUT_DIR, entryNames: "[name]", chunkNames: "[name]-[hash]" });
  const nameOf = (path: string) => path.slice(path.lastIndexOf("/") + 1);
  const entryPoints = new Map(Object.entries(metafile.outputs).map(([path, output]) => [nameOf(path), output.entryPoint]));
  const [main] = options.entryPoints as string[];

  let text = "";
  const split: SplitFiles = { shared: {}, lazy: {} };
  for (const file of outputFiles) {
    const name = nameOf(file.path);
    // Without dynamic import support, `import()` becomes a `require()` inside a promise, which evaluateModule answers.
    const { code } = await transform(file.text, { format: "cjs", target: TARGET, supported: { "dynamic-import": false } });
    const entryPoint = entryPoints.get(name);
    if (entryPoint === `${VFS_NAMESPACE}:${main}`) text = guardLoops(code);
    else split[entryPoint ? "lazy" : "shared"][name] = guardLoops(code);
  }
  return { text, split };
}

async function build(files: FileMap, entry: string, splitLazy = false): Promise<BuildResult> {
  const esbuildModule = await load();
  const options: EsbuildBrowser.BuildOptions = {
    entryPoints: [entry],
    bundle: true,
    jsx: "automatic",
    target: TARGET,
    logLevel: "silent",
    plugins: [createVfsPlugin(files)],
  };
  try {
    if (splitLazy && Object.values(files).some((text) => DYNAMIC_IMPORT.test(text))) return { ok: true, ...(await buildSplit(esbuildModule, options)) };
    const result = await esbuildModule.build({ ...options, write: false, format: "cjs" });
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
