// Long enough that re-running the code keeps the worker instead of restarting it.
const STOP_DELAY_MS = 2000;

let users = 0;
let stopTimer: ReturnType<typeof setTimeout> | undefined;
let stop: (() => Promise<void> | void) | null = null;
let resetData = () => {};
// Starts and stops run one at a time, in order.
let queue: Promise<void> = Promise.resolve();

async function startWorker() {
  // msw/browser has no server build, and this check drops the import from the server bundle.
  if (typeof window === "undefined" || stop) return;
  const [{ setupWorker }, { handlers }, { resetBill }, { lazyFileHandler }] = await Promise.all([
    import("msw/browser"),
    import("./restaurant-bill/handlers"),
    import("./restaurant-bill/db"),
    import("./lazy-file-handler"),
  ]);
  // Every visit starts from the same bill. Re-running the code keeps the changes, like a real server would.
  resetData = resetBill;
  resetData();
  const worker = setupWorker(...handlers, lazyFileHandler);
  await worker.start({ quiet: true, onUnhandledFrame: "bypass" });
  stop = worker.stop;
}

export function resetFakeData() {
  resetData();
}

async function stopWorker() {
  if (users > 0 || !stop) return;
  const stopNow = stop;
  stop = null;
  await stopNow();
}

// Starts a service worker that answers the learner's requests, so they show in the browser's Network tab.
// It covers the whole site, so it stops once nothing uses it and other pages stay unaffected.
export function acquireFakeServer(): { ready: Promise<void>; release: () => void } {
  users += 1;
  clearTimeout(stopTimer);
  const ready = queue.then(startWorker);
  queue = ready.catch(() => {});

  let released = false;
  return {
    ready,
    release() {
      if (released) return;
      released = true;
      users -= 1;
      if (users > 0) return;
      stopTimer = setTimeout(() => {
        queue = queue.then(stopWorker).catch(() => {});
      }, STOP_DELAY_MS);
    },
  };
}
