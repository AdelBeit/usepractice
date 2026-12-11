import { RUN_FLAG_CLEAR_DELAY_MS } from "./constants";
import { readStored, removeStored, writeStored } from "./storage";

// A frozen tab never clears the flag, so finding it on load means the last run hung.
// `runKey` is the problem key, or a separate key for the solution preview, so a hung solution run never holds the learner's run.
const runFlag = (runKey: string) => `${runKey}:run`;
const clearFlagTimers = new Map<string, ReturnType<typeof setTimeout>>();

export const clearRunning = (runKey: string) => removeStored(runFlag(runKey));

export const lastRunHung = (runKey: string) => readStored(runFlag(runKey)) !== null;

// Must run before the learner's code, which can hang the page. The flag clears itself once the page has stayed responsive.
export function markRunning(runKey: string) {
  writeStored(runFlag(runKey), "1");
  clearTimeout(clearFlagTimers.get(runKey));
  clearFlagTimers.set(runKey, setTimeout(() => clearRunning(runKey), RUN_FLAG_CLEAR_DELAY_MS));
}
