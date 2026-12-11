import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { THEME_STORAGE_KEY } from "./themes";
import { useTheme } from "./useTheme";
import { useWordWrap } from "./useWordWrap";

describe("word wrap", () => {
  it("is saved as 1 or 0, and every reader follows the toggle", () => {
    const first = renderHook(() => useWordWrap());
    const second = renderHook(() => useWordWrap());

    act(() => first.result.current[1]());
    expect(second.result.current[0]).toBe(true);
    expect(localStorage.getItem("interview-practice-wrap")).toBe("1");

    act(() => second.result.current[1]());
    expect(first.result.current[0]).toBe(false);
    expect(localStorage.getItem("interview-practice-wrap")).toBe("0");
  });
});

describe("theme", () => {
  it("is saved as its id, and follows another tab changing or clearing storage", () => {
    const { result } = renderHook(() => useTheme());

    act(() => result.current.setTheme("dracula"));
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dracula");

    localStorage.setItem(THEME_STORAGE_KEY, "tokyo-night");
    act(() => void window.dispatchEvent(new StorageEvent("storage", { key: THEME_STORAGE_KEY })));
    expect(result.current.theme.id).toBe("tokyo-night");

    localStorage.clear();
    act(() => void window.dispatchEvent(new StorageEvent("storage", { key: null })));
    expect(result.current.theme.id).not.toBe("tokyo-night");
  });
});
