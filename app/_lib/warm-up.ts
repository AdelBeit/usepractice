import { WARM_UP_FALLBACK_DELAY_MS, WARM_UP_IDLE_TIMEOUT_MS } from "./constants";
import { loadRunner } from "./runner-client";
import { tsTypesUrls } from "./ts-types-urls";

type NetworkInformation = { saveData?: boolean; effectiveType?: string };
type PriorityInit = RequestInit & { priority?: "low" | "high" | "auto" };

let started = false;

function isConstrained() {
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  return connection?.saveData === true || connection?.effectiveType === "slow-2g" || connection?.effectiveType === "2g";
}

function whenIdle(task: () => void) {
  if ("requestIdleCallback" in window) window.requestIdleCallback(task, { timeout: WARM_UP_IDLE_TIMEOUT_MS });
  else setTimeout(task, WARM_UP_FALLBACK_DELAY_MS);
}

// Same URL and default fetch options as ts-worker.ts, so the worker's later fetch is an HTTP cache hit.
async function prime(url: string) {
  const init: PriorityInit = { priority: "low" };
  const response = await fetch(url, init);
  await response.arrayBuffer();
}

export function warmUp() {
  if (started || isConstrained()) return;
  started = true;
  whenIdle(() => {
    const { lib, packages } = tsTypesUrls();
    void Promise.allSettled([loadRunner(), prime(lib), prime(packages)]);
  });
}
