// @vitest-environment node
import * as Comlink from "comlink";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TYPE_FILES_ERROR } from "./ts-type-files";

const initialize = vi.fn<() => Promise<void>>();
const setFiles = vi.fn();
let workers: FakeWorker[];

class FakeWorker extends EventTarget {
  terminated = false;
  private channel = new MessageChannel();

  constructor() {
    super();
    workers.push(this);
    this.channel.port1.onmessage = (event) => this.dispatchEvent(new MessageEvent("message", { data: event.data }));
    Comlink.expose({ initialize, setFiles }, this.channel.port2);
  }

  postMessage(message: unknown) {
    this.channel.port1.postMessage(message);
  }

  terminate() {
    this.terminated = true;
    this.channel.port1.close();
  }

  crash() {
    this.dispatchEvent(new Event("error"));
  }
}

const load = () => import("./ts-editor");
const sync = async () => (await load()).syncProjectFiles("demo", { "a.ts": "" });

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal("Worker", FakeWorker);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  initialize.mockReset().mockResolvedValue(undefined);
  setFiles.mockReset();
  workers = [];
});

afterEach(() => {
  for (const worker of workers) worker.terminate();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("the TypeScript worker", () => {
  it("is restarted once, then stays stopped", async () => {
    await sync();
    workers[0].crash();
    expect(workers).toHaveLength(2);
    expect(workers[0].terminated).toBe(true);

    await sync();
    expect(setFiles).toHaveBeenCalledTimes(2);

    workers[1].crash();
    await sync();
    expect(workers).toHaveLength(2);
    expect(setFiles).toHaveBeenCalledTimes(2);
  });

  it("does not keep a failed start", async () => {
    initialize.mockRejectedValueOnce(new Error("offline"));
    await sync();
    await sync();
    expect(workers).toHaveLength(2);
    expect(setFiles).toHaveBeenCalledTimes(1);
  });

  it("stays off without its type files, and says that is why", async () => {
    initialize.mockRejectedValue(Object.assign(new Error("404"), { name: TYPE_FILES_ERROR }));
    const { loadTypescript, useWorkerDeaths } = await load();

    await expect(loadTypescript()).rejects.toThrow("404");
    await vi.waitFor(() => expect(useWorkerDeaths.getState()).toMatchObject({ deaths: 2, typeFilesMissing: true }));
    await expect(loadTypescript()).rejects.toThrow("Type checking stopped.");
  });

  it("starts again on request after giving up", async () => {
    const { restartTypescript, useWorkerDeaths } = await load();
    await sync();
    workers[0].crash();
    await sync();
    workers[1].crash();

    restartTypescript();
    await sync();
    expect(workers).toHaveLength(3);
    expect(setFiles).toHaveBeenCalledTimes(3);
    expect(useWorkerDeaths.getState()).toMatchObject({ deaths: 0, typeFilesMissing: false });
  });

  it("replaces a working worker on request without counting a death", async () => {
    const { restartTypescript, useWorkerDeaths } = await load();
    await sync();

    restartTypescript();
    expect(workers[0].terminated).toBe(true);
    await sync();
    expect(workers).toHaveLength(2);
    expect(useWorkerDeaths.getState().deaths).toBe(0);
  });

  it("gives up after the restart fails to start too", async () => {
    initialize.mockRejectedValue(new Error("offline"));
    await sync();
    await vi.waitFor(() => expect(workers.every((worker) => worker.terminated)).toBe(true));
    await sync();
    expect(workers).toHaveLength(2);
  });
});
