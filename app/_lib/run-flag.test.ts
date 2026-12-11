import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RUN_FLAG_CLEAR_DELAY_MS } from "./constants";
import { clearRunning, lastRunHung, markRunning } from "./run-flag";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
});

describe("the hung-run flag", () => {
  it("is stored as soon as a run is marked, and cleared once the page stays responsive", () => {
    markRunning("demo");
    expect(localStorage.getItem("demo:run")).toBe("1");
    expect(lastRunHung("demo")).toBe(true);

    vi.advanceTimersByTime(RUN_FLAG_CLEAR_DELAY_MS);
    expect(lastRunHung("demo")).toBe(false);
  });

  it("waits the full delay again after another run", () => {
    markRunning("again");
    vi.advanceTimersByTime(RUN_FLAG_CLEAR_DELAY_MS - 1);
    markRunning("again");
    vi.advanceTimersByTime(RUN_FLAG_CLEAR_DELAY_MS - 1);
    expect(lastRunHung("again")).toBe(true);

    clearRunning("again");
    expect(lastRunHung("again")).toBe(false);
  });
});
