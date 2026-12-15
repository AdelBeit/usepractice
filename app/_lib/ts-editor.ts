import { autocompletion } from "@codemirror/autocomplete";
import { linter } from "@codemirror/lint";
import { StateEffect } from "@codemirror/state";
import type { Extension } from "@codemirror/state";
import type { EditorView } from "@codemirror/view";
import * as Comlink from "comlink";
import { create } from "zustand";
import { RENAME_EDITS_TIMEOUT_MS, TS_WORKER_RESTART_LIMIT } from "./constants";
import type { FileMap } from "./runner-types";
import type { FileEdits, ProjectWorker } from "./ts-project-sync";
import { renderSignature } from "./ts-signature";
import { TYPE_FILES_ERROR } from "./ts-type-files";

// `run` names the worker the service was loaded for, so a service of a replaced worker can be told apart.
export type TypescriptService = { run: string; extensionsFor: (path: string) => Extension[] };

// `typeFilesMissing` says whether the latest death was a failure to fetch the type files.
export const useWorkerDeaths = create(() => ({ deaths: 0, restarts: 0, typeFilesMissing: false }));

const workerRun = ({ restarts, deaths }: { restarts: number; deaths: number }) => `${restarts}.${deaths}`;

export const useTypescriptRun = () => useWorkerDeaths(workerRun);
export const useTypescriptDeaths = () => useWorkerDeaths((state) => state.deaths);
export const useTypeFilesMissing = () => useWorkerDeaths((state) => state.typeFilesMissing);
export const typescriptStopped = (deaths: number) => deaths > TS_WORKER_RESTART_LIMIT;

let worker: Promise<Comlink.Remote<ProjectWorker>> | undefined;
let stopWorker: (() => void) | undefined;

// A worker that fails to start or throws is replaced right away, until it has died more often than the limit.
function startWorker() {
  const inner = new Worker(new URL("./ts-worker.ts", import.meta.url), { type: "module" });
  const remote = Comlink.wrap<ProjectWorker>(inner);
  return new Promise<Comlink.Remote<ProjectWorker>>((resolve, reject) => {
    let dead = false;
    function die(error: unknown) {
      if (dead) return;
      dead = true;
      inner.terminate();
      worker = undefined;
      reject(error);
      console.warn("The TypeScript worker stopped.", error);
      const typeFilesMissing = error instanceof Error && error.name === TYPE_FILES_ERROR;
      useWorkerDeaths.setState(({ deaths }) => ({ deaths: deaths + 1, typeFilesMissing }));
      getWorker().catch(() => {});
    }
    // A worker stopped on request is not a death.
    stopWorker = () => {
      dead = true;
      inner.terminate();
      reject(new Error("Type checking restarted."));
    };
    inner.addEventListener("error", (event) => die(new Error(event.message || "The TypeScript worker stopped unexpectedly")));
    remote.initialize().then(() => resolve(remote), die);
  });
}

// The next load starts a fresh worker, which requests the type files again.
export function restartTypescript() {
  stopWorker?.();
  stopWorker = undefined;
  worker = undefined;
  useWorkerDeaths.setState(({ restarts }) => ({ deaths: 0, restarts: restarts + 1, typeFilesMissing: false }));
}

async function getWorker() {
  if (typescriptStopped(useWorkerDeaths.getState().deaths)) throw new Error("Type checking stopped.");
  worker ??= startWorker();
  return worker;
}

const refreshDiagnostics = StateEffect.define<null>();

// The diagnostics only re-run on edits to the shown file, so this asks for a run after the worker's other files changed.
export function relint(view: EditorView) {
  view.dispatch({ effects: refreshDiagnostics.of(null) });
}

export const projectRoot = (problem: string) => `/${problem}`;
export const projectPath = (problem: string, fileName: string) => `${projectRoot(problem)}/${fileName}`;

export async function syncProjectFiles(problem: string, files: FileMap) {
  try {
    await (await getWorker()).setFiles({ root: projectRoot(problem), files });
  } catch {}
}

// The import edits for renaming `from` to `to` in `files`, the project before the rename. Null when the service fails or is too slow.
export async function fileRenameEdits(problem: string, files: FileMap, from: string, to: string): Promise<FileEdits[] | null> {
  const request = getWorker()
    .then((remote) => remote.getRenameEdits({ project: { root: projectRoot(problem), files }, from, to }))
    .catch((error: unknown) => {
      console.debug("Imports were not updated after the rename.", error);
      return null;
    });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<null>((resolve) => {
    timer = setTimeout(() => {
      console.debug("Imports were not updated after the rename: the TypeScript service took too long.");
      resolve(null);
    }, RENAME_EDITS_TIMEOUT_MS);
  });
  try {
    return await Promise.race([request, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export async function loadTypescript(): Promise<TypescriptService> {
  const run = workerRun(useWorkerDeaths.getState());
  const [remote, ts] = await Promise.all([getWorker(), import("@valtown/codemirror-ts")]);
  const diagnostics = linter(
    async (view) => {
      const config = view.state.facet(ts.tsFacetWorker);
      if (!config) return [];
      const [lints, unnecessary] = await Promise.all([config.worker.getLints({ path: config.path, diagnosticCodesToIgnore: [] }), remote.getUnnecessary(config.path)]);
      const found = [...lints, ...unnecessary.map((range) => ({ ...range, severity: "hint" as const, markClass: "cm-unnecessary" }))];
      // A rename can take type checking away from the file while the worker is still answering.
      return view.state.facet(ts.tsFacetWorker) ? found : [];
    },
    { needsRefresh: (update) => update.transactions.some((transaction) => transaction.effects.some((effect) => effect.is(refreshDiagnostics))) },
  );
  const shared = [ts.tsSyncWorker(), diagnostics, autocompletion({ override: [ts.tsAutocompleteWorker()] }), ts.tsHoverWorker({ renderTooltip: renderSignature })];
  return { run, extensionsFor: (path) => [ts.tsFacetWorker.of({ worker: remote, path }), shared] };
}
