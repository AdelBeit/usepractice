import * as Comlink from "comlink";
import type { BuildResult, FileMap } from "./runner-types";
import type { RunnerApi } from "./runner-worker";

type Connection = {
  worker: Worker;
  api: Comlink.Remote<RunnerApi>;
  ready: Promise<void>;
  untilCrash: <Call>(call: Call) => Promise<Awaited<Call>>;
};

let connection: Connection | undefined;
let isReady = false;

export function runnerReady() {
  return isReady;
}

function drop(worker: Worker) {
  worker.terminate();
  if (connection?.worker === worker) {
    connection = undefined;
    isReady = false;
  }
}

// Comlink leaves calls to a crashed worker unsettled, so the worker's error event rejects them.
function connect(): Connection {
  const worker = new Worker(new URL("./runner-worker.ts", import.meta.url), { type: "module" });
  const api = Comlink.wrap<RunnerApi>(worker);
  const rejects = new Set<(error: Error) => void>();
  worker.addEventListener("error", (event) => {
    const error = new Error(event.message || "The runner stopped unexpectedly");
    for (const reject of rejects) reject(error);
    rejects.clear();
    drop(worker);
  });
  function untilCrash<Call>(call: Call) {
    return new Promise<Awaited<Call>>((resolve, reject) => {
      rejects.add(reject);
      Promise.resolve(call)
        .then(resolve, reject)
        .finally(() => rejects.delete(reject));
    });
  }
  const ready = untilCrash(api.init());
  ready.then(
    () => {
      isReady = true;
    },
    () => drop(worker),
  );
  return { worker, api, ready, untilCrash };
}

// Starts the worker and the wasm download. After a failure the next call starts over.
export function loadRunner(): Promise<void> {
  connection ??= connect();
  return connection.ready;
}

type Job = {
  id: number;
  files: FileMap;
  entry: string;
  splitLazy: boolean;
  settle: (result: BuildResult | null) => void;
  fail: (error: unknown) => void;
};

let latestId = 0;
let running = false;
let pending: Job | undefined;

async function send(job: Job): Promise<BuildResult> {
  await loadRunner();
  const current = connection;
  if (!current) throw new Error("The runner stopped");
  try {
    return await current.untilCrash(current.api.build(job.files, job.entry, job.splitLazy));
  } catch (error) {
    return { ok: false, errors: [error instanceof Error ? error.message : String(error)] };
  }
}

async function run(job: Job) {
  running = true;
  try {
    const result = await send(job);
    job.settle(job.id === latestId ? result : null);
  } catch (error) {
    job.fail(error);
  } finally {
    running = false;
    const next = pending;
    pending = undefined;
    if (next) void run(next);
  }
}

// Resolves with null when a newer request has replaced this one, so only the newest source is ever shown.
// With `splitLazy`, a file behind an `import()` is built on its own, to be downloaded when the import runs.
export function buildFiles(files: FileMap, entry: string, splitLazy = false): Promise<BuildResult | null> {
  const id = ++latestId;
  return new Promise((settle, fail) => {
    const job: Job = { id, files, entry, splitLazy, settle, fail };
    if (running) {
      pending?.settle(null);
      pending = job;
    } else {
      void run(job);
    }
  });
}
