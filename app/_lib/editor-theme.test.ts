import { setDiagnostics } from "@codemirror/lint";
import type { Diagnostic } from "@codemirror/lint";
import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { describe, expect, it } from "vitest";
import { lightEditorTheme } from "./editor-theme";

const unused: Diagnostic = { from: 6, to: 7, severity: "hint", message: "never read", markClass: "cm-unnecessary" };
const wrongType: Diagnostic = { from: 6, to: 7, severity: "error", message: "wrong type" };

function underline(diagnostics: Diagnostic[]) {
  const view = new EditorView({ parent: document.body, state: EditorState.create({ doc: "const b = 1;", extensions: lightEditorTheme }) });
  view.dispatch(setDiagnostics(view.state, diagnostics));
  const image = getComputedStyle(view.dom.querySelector(".cm-unnecessary")!).backgroundImage;
  view.destroy();
  return image;
}

describe("unnecessary code", () => {
  it("has no underline of its own", () => {
    expect(underline([unused])).toBe("none");
  });

  it("keeps the underline of an error on the same text", () => {
    expect(underline([wrongType, unused])).toContain("url(");
  });
});
