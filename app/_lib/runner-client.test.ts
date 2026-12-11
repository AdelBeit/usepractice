// @vitest-environment node
import * as Comlink from "comlink";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BuildResult, FileMap } from "./runner-types";

type FakeApi = { init: () => Promise<void>; build: (files: FileMap, entry: string) => Promise<BuildResult> };

const built = (text: string): BuildResult => ({ ok: true, text });
const never = () => new Promise<never>(() => {});

let api: FakeApi;
let workers: FakeWorker[];

class FakeWorker extends EventTarget {
  terminated = false;
  private channel = new MessageChannel();

  constructor() {
    super();
    workers.push(this);
    this.channel.port1.onmessage = (event) => this.dispatchEvent(new MessageEvent("message", { data: event.data }));
    Comlink.expose(api, this.channel.port2);
  }

  postMessage(message: unknown) {
    this.channel.port1.postMessage(message);
  }

  terminate() {
    this.terminated = true;
    this.channel.port1.close();
  }

  crash(message: string) {
    this.dispatchEvent(Object.assign(new Event("error"), { message }));
  }
}

const load = () => import("./runner-client");

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal("Worker", FakeWorker);
  workers = [];
  api = { init: async () => {}, build: async (files, entry) => built(files[entry]) };
});

afterEach(() => {
  for (const worker of workers) worker.terminate();
  vi.unstubAllGlobals();
});

describe("the runner client", () => {
  it("builds through one worker and reports that it is ready", async () => {
    const { buildFiles, runnerReady } = await load();
    expect(await buildFiles({ "a.ts": "one" }, "a.ts")).toEqual(built("one"));
    expect(await buildFiles({ "a.ts": "two" }, "a.ts")).toEqual(built("two"));
    expect(runnerReady()).toBe(true);
    expect(workers).toHaveLength(1);
  });

  it("drops every build but the newest", async () => {
    const { buildFiles } = await load();
    const results = await Promise.all(["one", "two", "three"].map((text) => buildFiles({ "a.ts": text }, "a.ts")));
    expect(results).toEqual([null, null, built("three")]);
  });

  it("fails the build in flight when the worker crashes, then starts a new worker", async () => {
    const { buildFiles, runnerReady } = await load();
    let started = () => {};
    const building = new Promise<void>((resolve) => {
      started = resolve;
    });
    api.build = () => {
      started();
      return never();
    };
    const result = buildFiles({ "a.ts": "one" }, "a.ts");
    await building;
    workers[0].crash("out of memory");
    expect(await result).toEqual({ ok: false, errors: ["out of memory"] });
    expect(workers[0].terminated).toBe(true);
    expect(runnerReady()).toBe(false);

    api.build = async () => built("again");
    expect(await buildFiles({ "a.ts": "one" }, "a.ts")).toEqual(built("again"));
    expect(workers).toHaveLength(2);
  });

  it("starts over after a failed load", async () => {
    const { loadRunner } = await load();
    api.init = async () => {
      throw new Error("no wasm");
    };
    await expect(loadRunner()).rejects.toThrow("no wasm");
    expect(workers[0].terminated).toBe(true);

    api.init = async () => {};
    await expect(loadRunner()).resolves.toBeUndefined();
    expect(workers).toHaveLength(2);
  });

  it("rejects the load when the worker crashes during it", async () => {
    const { loadRunner } = await load();
    api.init = never;
    const loading = loadRunner();
    workers[0].crash("");
    await expect(loading).rejects.toThrow("The runner stopped unexpectedly");
  });
});
