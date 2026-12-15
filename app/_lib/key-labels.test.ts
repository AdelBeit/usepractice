import { describe, expect, it } from "vitest";
import { keyLabel } from "./key-labels";
import { COMMANDS, EDITOR_SHORTCUTS } from "./shortcut-list";

describe("keyLabel", () => {
  it("names only the platform's own modifier", () => {
    expect(keyLabel("Alt/Option+Shift+F", false)).toBe("Alt+Shift+F");
    expect(keyLabel("Alt/Option+Shift+F", true)).toBe("Option+Shift+F");
    expect(keyLabel("Ctrl/Cmd+Alt/Option+G", true)).toBe("Cmd+Option+G");
  });

  it("picks one side of a separate Mac combo", () => {
    expect(keyLabel("Ctrl+Y (Mac: Cmd+Shift+Z)", false)).toBe("Ctrl+Y");
    expect(keyLabel("Ctrl+Y (Mac: Cmd+Shift+Z)", true)).toBe("Cmd+Shift+Z");
  });

  it("leaves no listed shortcut naming both platforms", () => {
    const docs = [...Object.values(COMMANDS).flatMap((command) => command.docs), ...EDITOR_SHORTCUTS.common, ...EDITOR_SHORTCUTS.more];
    for (const { combo } of docs) {
      for (const mac of [false, true]) expect(keyLabel(combo, mac)).not.toMatch(/Mac:|Alt\/Option|Ctrl\/Cmd/);
    }
  });
});
