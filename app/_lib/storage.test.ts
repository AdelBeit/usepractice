import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createStorageStore } from "./storage";

const block = () => {
  for (const method of ["getItem", "setItem", "removeItem"] as const) {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error("blocked");
    });
  }
};

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("createStorageStore", () => {
  it("keeps each value as raw text under its own key", () => {
    const storage = createStorageStore();
    storage.write("a:code", "const a = 1;");
    storage.write("a:wrap", "1");
    expect(localStorage.getItem("a:code")).toBe("const a = 1;");
    expect(localStorage.getItem("a:wrap")).toBe("1");

    storage.remove("a:code");
    expect(localStorage.getItem("a:code")).toBeNull();
    expect(storage.read("a:code")).toBeNull();
  });

  it("keeps values in memory when localStorage is blocked, until they are forgotten", () => {
    block();
    const storage = createStorageStore();
    storage.write("key", "typed");
    expect(storage.read("key")).toBe("typed");

    storage.forget();
    expect(storage.read("key")).toBeNull();
  });

  it("renders the server value on the server and the stored value in the browser", () => {
    localStorage.setItem("key", "saved");
    const storage = createStorageStore();
    const useKey = () => storage.useValue(() => storage.read("key"), "default");

    expect(renderToString(createElement(() => useKey()))).toBe("default");

    const { result } = renderHook(useKey);
    expect(result.current).toBe("saved");
    act(() => storage.write("key", "next"));
    expect(result.current).toBe("next");
    act(() => storage.remove("key"));
    expect(result.current).toBeNull();
  });
});
