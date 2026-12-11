import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { THEME_STORAGE_KEY } from "./themes";
import { readThemeId, subscribeTheme, useTheme } from "./useTheme";

describe("subscribeTheme", () => {
  it("follows a theme saved in another tab", () => {
    const { result } = renderHook(() => useTheme());
    result.current.setTheme("dracula");
    const listener = vi.fn();
    const unsubscribe = subscribeTheme(listener);

    localStorage.setItem(THEME_STORAGE_KEY, "tokyo-night");
    window.dispatchEvent(new StorageEvent("storage", { key: THEME_STORAGE_KEY }));
    expect(listener).toHaveBeenCalled();
    expect(readThemeId()).toBe("tokyo-night");

    window.dispatchEvent(new StorageEvent("storage", { key: "component-practice/accordion:code" }));
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
  });
});
