import { LOOP_GUARD_CHECK_INTERVAL, LOOP_GUARD_LIMIT_MS } from "./constants";

let ticks = 0;
let armed = false;
let startedAt = 0;
let disarmTimer: ReturnType<typeof setTimeout> | undefined;

export function loopGuard() {
  if (++ticks % LOOP_GUARD_CHECK_INTERVAL !== 0) return;
  const now = performance.now();
  if (!armed) {
    armed = true;
    startedAt = now;
    // Any yield to the browser starts a fresh measurement.
    disarmTimer = setTimeout(() => {
      armed = false;
    }, 0);
    return;
  }
  if (now - startedAt > LOOP_GUARD_LIMIT_MS) {
    throw new Error("Possible infinite loop: this code kept the page busy for over a second, so it was stopped. Check the loop's exit condition.");
  }
}

export function resetLoopGuard() {
  clearTimeout(disarmTimer);
  ticks = 0;
  armed = false;
}
