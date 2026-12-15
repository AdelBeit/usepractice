import { afterEach, describe, expect, it, vi } from "vitest";
import { COMMANDS } from "./shortcut-list";

afterEach(() => vi.restoreAllMocks());

describe.each([
  { platform: "MacIntel", mac: true },
  { platform: "Win32", mac: false },
  { platform: "Linux x86_64", mac: false },
])("shortcuts on $platform", ({ platform, mac }) => {
  it("uses the platform modifier for app commands", () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue(platform);
    const key = (key: string, code: string, shiftKey: boolean, correct: boolean) => new KeyboardEvent("keydown", {
      key, code, shiftKey, metaKey: correct === mac, ctrlKey: correct !== mac,
    });
    expect(COMMANDS.openPalette.match(key("P", "KeyP", true, true))).toBe(true);
    expect(COMMANDS.openPalette.match(key("P", "KeyP", true, false))).toBe(false);
    expect(COMMANDS.saveCode.match(key("s", "KeyS", false, true))).toBe(true);
    expect(COMMANDS.saveCode.match(key("s", "KeyS", false, false))).toBe(false);
    expect(COMMANDS.openPalette.match(new KeyboardEvent("keydown", { key: "P", code: "KeyP", shiftKey: true, metaKey: true, ctrlKey: true }))).toBe(false);
  });

  it("continues to use the Alt or Option key for formatting", () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue(platform);
    expect(COMMANDS.formatCode.match(new KeyboardEvent("keydown", { code: "KeyF", altKey: true, shiftKey: true }))).toBe(true);
  });

});
