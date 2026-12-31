import { afterEach, describe, expect, it, vi } from "vitest";
import { keyLabel } from "./key-labels";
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
    expect(keyLabel(COMMANDS.openPalette.docs[0].combo, mac)).toBe(mac ? "Cmd+Shift+P" : "Ctrl+Shift+P");
    expect(COMMANDS.formatCode.match(new KeyboardEvent("keydown", { key: mac ? "Ï" : "F", code: "KeyF", shiftKey: true, altKey: true }))).toBe(true);
    expect(keyLabel(COMMANDS.formatCode.docs[0].combo, mac)).toBe(mac ? "Option+Shift+F" : "Alt+Shift+F");
  });

  it("uses modified preview shortcuts outside text fields", () => {
    for (const [command, letter, oldLetter] of [[COMMANDS.toggleSolution, "Y", "S"], [COMMANDS.openPreview, "O", "O"]] as const) {
      const chord = { key: mac ? "Ø" : letter, code: `Key${letter}`, altKey: true, shiftKey: true };
      expect(command.match(new KeyboardEvent("keydown", { key: oldLetter.toLowerCase() }))).toBe(false);
      expect(command.match(new KeyboardEvent("keydown", chord))).toBe(true);
      expect(command.match(new KeyboardEvent("keydown", { ...chord, repeat: true }))).toBe(false);
      expect(keyLabel(command.docs[0].combo, mac)).toBe(`${mac ? "Option" : "Alt"}+Shift+${letter}`);

      const input = document.createElement("input");
      const typing = new KeyboardEvent("keydown", chord);
      input.dispatchEvent(typing);
      expect(command.match(typing)).toBe(false);
    }
  });
});
