import { afterEach, expect, it, vi } from "vitest";
import { acquireFakeServer } from "./fake-server";

const worker = vi.hoisted(() => ({ start: vi.fn(async () => {}), stop: vi.fn(async () => {}) }));
vi.mock("msw/browser", () => ({ setupWorker: () => worker }));

afterEach(() => vi.useRealTimers());

it("keeps the worker while the code re-runs, stops it after the learner leaves, and can start again", async () => {
  vi.useFakeTimers();
  const first = acquireFakeServer();
  await first.ready;
  first.release();
  const rerun = acquireFakeServer();
  await rerun.ready;
  await vi.advanceTimersByTimeAsync(10_000);
  expect(worker.start).toHaveBeenCalledTimes(1);
  expect(worker.stop).not.toHaveBeenCalled();

  rerun.release();
  await vi.advanceTimersByTimeAsync(10_000);
  expect(worker.stop).toHaveBeenCalledTimes(1);

  await acquireFakeServer().ready;
  expect(worker.start).toHaveBeenCalledTimes(2);
});
