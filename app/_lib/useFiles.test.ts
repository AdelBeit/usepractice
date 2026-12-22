import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { entryStarter } from "./files";
import { resetFile, useFiles } from "./useFiles";

const STARTER = entryStarter("starter");
const TWO_FILES = [...STARTER, { id: "Box.tsx", name: "Box.tsx", text: "box" }];

describe("useFiles", () => {
  it("shows a file added in another tab once this tab regains focus", () => {
    const { result } = renderHook(() => useFiles("two-tabs", STARTER));
    act(() => void result.current.addFile("mine.ts"));
    const stored = JSON.parse(localStorage.getItem("two-tabs:files") ?? "[]");
    localStorage.setItem("two-tabs:files", JSON.stringify([...stored, { id: "other", name: "theirs.ts" }]));

    act(() => void window.dispatchEvent(new Event("focus")));

    expect(result.current.files.map((file) => file.name).slice(1)).toEqual(["mine.ts", "theirs.ts"]);
  });

  it("shows it too when the tab regained focus while no problem was on screen", () => {
    const first = renderHook(() => useFiles("off-screen", STARTER));
    act(() => void first.result.current.addFile("mine.ts"));
    first.unmount();
    const stored = JSON.parse(localStorage.getItem("off-screen:files") ?? "[]");
    localStorage.setItem("off-screen:files", JSON.stringify([...stored, { id: "other", name: "theirs.ts" }]));

    act(() => void window.dispatchEvent(new Event("focus")));

    const { result } = renderHook(() => useFiles("off-screen", STARTER));
    expect(result.current.files.map((file) => file.name).slice(1)).toEqual(["mine.ts", "theirs.ts"]);
  });

  it("shows text saved in another tab as soon as the storage event arrives", () => {
    const { result } = renderHook(() => useFiles("preview", STARTER));
    localStorage.setItem("preview:code", "theirs");

    act(() => void window.dispatchEvent(new StorageEvent("storage", { key: "preview:code" })));

    expect(result.current.readFile("entry")).toBe("theirs");
  });

  it("does not re-render while not live, and reads what is stored on the next render", () => {
    let renders = 0;
    const { result, rerender } = renderHook(() => {
      renders += 1;
      return useFiles("hidden", STARTER, { live: false });
    });
    act(() => result.current.writeFile("entry", "typed"));
    expect(renders).toBe(1);

    rerender();
    expect(result.current.readFile("entry")).toBe("typed");
  });

  it("keeps what is typed when localStorage is blocked", () => {
    for (const method of ["getItem", "setItem"] as const) {
      vi.spyOn(Storage.prototype, method).mockImplementation(() => {
        throw new Error("blocked");
      });
    }
    const { result } = renderHook(() => useFiles("blocked", STARTER));

    act(() => result.current.writeFile("entry", "typed"));

    expect(result.current.readFile("entry")).toBe("typed");
    vi.restoreAllMocks();
  });

  it("resets only the file asked for", () => {
    const { result } = renderHook(() => useFiles("reset-one", TWO_FILES));
    act(() => {
      result.current.writeFile("entry", "changed");
      result.current.writeFile("Box.tsx", "changed too");
    });
    act(() => resetFile("reset-one", "entry"));
    expect(result.current.readFile("entry")).toBe("starter");
    expect(result.current.readFile("Box.tsx")).toBe("changed too");
  });
});
