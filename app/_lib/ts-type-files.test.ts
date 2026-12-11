import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchTypeFiles, TYPE_FILES_ERROR } from "./ts-type-files";

const found = () => Response.json({ "a.d.ts": "" });
const answer = (packages: () => Promise<Response>) => vi.stubGlobal("fetch", (url: string) => (url.includes("/packages") ? packages() : Promise.resolve(found())));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchTypeFiles", () => {
  it("returns both files", async () => {
    answer(async () => found());
    await expect(fetchTypeFiles()).resolves.toEqual([{ "a.d.ts": "" }, { "a.d.ts": "" }]);
  });

  it.each([
    ["an error status", async () => new Response("no", { status: 500 })],
    ["a network error", () => Promise.reject(new TypeError("Failed to fetch"))],
  ])("fails when one of them gets %s", async (_, packages) => {
    answer(packages);
    await expect(fetchTypeFiles()).rejects.toMatchObject({ name: TYPE_FILES_ERROR });
  });
});
