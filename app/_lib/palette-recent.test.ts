import { describe, expect, it, vi } from "vitest";
import { orderItems, parseRecent, readRecent, rememberRecent, withRecent } from "./palette-recent";

const item = (id: string, label: string) => ({ id, label });
const items = [item("wrap", "Toggle word wrap"), item("theme", "Change theme"), item("done", "Problem: Mark as done"), item("help", "Show keyboard shortcuts")];

describe("withRecent", () => {
  it("puts the command first and drops its older entry", () => {
    expect(withRecent(["a", "b", "c"], "b")).toEqual(["b", "a", "c"]);
    expect(withRecent([], "a")).toEqual(["a"]);
  });

  it("keeps the 50 most recent", () => {
    const full = Array.from({ length: 50 }, (_, index) => `id${index}`);
    const next = withRecent(full, "new");
    expect(next).toHaveLength(50);
    expect(next[0]).toBe("new");
    expect(next).not.toContain("id49");
  });
});

describe("parseRecent", () => {
  it("reads a stored list and ignores anything else", () => {
    expect(parseRecent('["a","b"]')).toEqual(["a", "b"]);
    expect(parseRecent('["a",3,null]')).toEqual(["a"]);
    expect(parseRecent("{}")).toEqual([]);
    expect(parseRecent("not json")).toEqual([]);
    expect(parseRecent(null)).toEqual([]);
  });
});

describe("rememberRecent", () => {
  it("saves a JSON list, which another tab can change before the next read", () => {
    rememberRecent("wrap");
    expect(localStorage.getItem("usepractice-palette-recent")).toBe('["wrap"]');

    localStorage.setItem("usepractice-palette-recent", '["theirs"]');
    window.dispatchEvent(new StorageEvent("storage", { key: "usepractice-palette-recent" }));
    expect(readRecent()).toEqual(["theirs"]);
  });

  it("keeps them for this tab when localStorage is blocked", () => {
    for (const method of ["getItem", "setItem"] as const) {
      vi.spyOn(Storage.prototype, method).mockImplementation(() => {
        throw new Error("blocked");
      });
    }
    rememberRecent("theme");
    expect(readRecent()[0]).toBe("theme");
    vi.restoreAllMocks();
  });
});

describe("orderItems", () => {
  it("sorts by label when nothing was used", () => {
    const { recent, rest } = orderItems(items, []);
    expect(recent).toEqual([]);
    expect(rest.map(({ label }) => label)).toEqual(["Change theme", "Problem: Mark as done", "Show keyboard shortcuts", "Toggle word wrap"]);
  });

  it("puts recently used items first, most recent first, then the rest by label", () => {
    const { recent, rest } = orderItems(items, ["wrap", "done"]);
    expect(recent.map(({ id }) => id)).toEqual(["wrap", "done"]);
    expect(rest.map(({ id }) => id)).toEqual(["theme", "help"]);
  });

  it("skips ids the page does not offer and repeated ids", () => {
    const { recent, rest } = orderItems(items, ["gone", "help", "help"]);
    expect(recent.map(({ id }) => id)).toEqual(["help"]);
    expect(rest).toHaveLength(3);
  });
});
