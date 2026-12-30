import { describe, expect, it } from "vitest";
import { helpDocs } from "./shortcut-list";

const combos = (hasEditor: boolean) => helpDocs(hasEditor).map(({ combo }) => combo);

describe("helpDocs", () => {
  it("lists every row on a page with an editor", () => {
    expect(combos(true)).toEqual(expect.arrayContaining(["Ctrl/Cmd+Shift+P", "Ctrl/Cmd+S", "Alt/Option+Z", "F2", "Ctrl/Cmd+Shift+X", "S", "O"]));
  });

  it("leaves out editor and file rows on a page without an editor", () => {
    const shown = combos(false);
    expect(shown).toEqual(expect.arrayContaining(["Ctrl/Cmd+Shift+P", "R", "Q", "/"]));
    for (const combo of ["Ctrl/Cmd+S", "Alt/Option+Shift+F", "Alt/Option+Z", "E", "F2", "Ctrl/Cmd+Shift+X", "S", "O", "N, F, R or D (file menu)"]) {
      expect(shown).not.toContain(combo);
    }
  });
});
