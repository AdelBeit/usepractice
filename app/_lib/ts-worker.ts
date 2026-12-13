import { createSystem, createVirtualTypeScriptEnvironment } from "@typescript/vfs";
import { createWorker } from "@valtown/codemirror-ts/worker";
import * as Comlink from "comlink";
import ts from "typescript";
import { createProjectSync } from "./ts-project-sync";
import type { ProjectWorker } from "./ts-project-sync";
import { fetchTypeFiles } from "./ts-type-files";
import { unnecessaryRanges } from "./ts-unnecessary";

const compilerOptions: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  strict: true,
  skipLibCheck: true,
  allowJs: true,
  resolveJsonModule: true,
  moduleDetection: ts.ModuleDetectionKind.Force,
  lib: ["esnext", "dom", "dom.iterable"],
};

const base = createWorker(async function () {
  const files = new Map<string, string>();
  const [libs, packages] = await fetchTypeFiles();
  for (const [name, text] of Object.entries(libs)) files.set(`/${name}`, text);
  for (const [name, text] of Object.entries(packages)) files.set(name, text);
  return createVirtualTypeScriptEnvironment(createSystem(files), [], ts, compilerOptions);
});

let projectSync: ReturnType<typeof createProjectSync> | undefined;

function getProjectSync() {
  const env = base.getEnv();
  if (!env) return undefined;
  projectSync ??= createProjectSync(env);
  return projectSync;
}

const worker: ProjectWorker = {
  ...base,
  setFiles(project) {
    getProjectSync()?.setFiles(project);
  },
  getRenameEdits(request) {
    const sync = getProjectSync();
    if (!sync) throw new Error("The TypeScript environment is not ready.");
    return sync.renameEdits(request);
  },
  getUnnecessary(path) {
    const env = base.getEnv();
    return env ? unnecessaryRanges(env, path) : [];
  },
};

Comlink.expose(worker);
