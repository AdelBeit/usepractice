// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import { evaluateModule } from "./evaluate-module";
import { readLazyFile } from "./lazy-files";

afterEach(() => vi.unstubAllGlobals());

it("downloads a lazy file once, when it is first imported, and shares state with it", async () => {
  const fetched = vi.fn(async (url: string) => new Response(readLazyFile(url.split("/").at(-1) ?? "")));
  vi.stubGlobal("fetch", fetched);
  const page = evaluateModule('exports.store = require("./store.js"); exports.open = () => Promise.resolve().then(() => require("./Receipt.js"));', {
    shared: { "store.js": "exports.items = 1;" },
    lazy: { "Receipt.js": 'exports.store = require("./store.js");' },
  }) as { store: object; open: () => Promise<{ store: object }> };
  expect(fetched).not.toHaveBeenCalled();

  const [first, second] = await Promise.all([page.open(), page.open()]);
  expect(first.store).toBe(page.store);
  expect(second).toBe(first);
  expect(fetched).toHaveBeenCalledTimes(1);
});
