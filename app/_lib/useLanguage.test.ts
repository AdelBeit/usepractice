import { language as languageFacet } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import type { Extension } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { lightEditorTheme } from "./editor-theme";
import { languageKind, useLanguage } from "./useLanguage";

const nameOf = (extensions: Extension) => EditorState.create({ extensions }).facet(languageFacet)?.name;

describe("language by file type", () => {
  it("picks the kind from the extension", () => {
    expect(["a.tsx", "a.ts", "data.json", "notes/read.md", "notes.txt"].map(languageKind)).toEqual(["script", "script", "script", "markdown", "none"]);
  });

  it("follows the file name, loading markdown when it is first needed", async () => {
    const { result, rerender } = renderHook(useLanguage, { initialProps: "a.ts" });
    expect(nameOf(result.current)).toBe("typescript");

    rerender("a.md");
    await waitFor(() => expect(nameOf(result.current)).toBe("markdown"));

    rerender("a.txt");
    expect(nameOf(result.current)).toBeUndefined();
  });

  it("colors markdown headings, emphasis and links", async () => {
    const { result } = renderHook(useLanguage, { initialProps: "a.md" });
    await waitFor(() => expect(nameOf(result.current)).toBe("markdown"));

    const view = new EditorView({ parent: document.body, doc: "# Title\n*soft* [site](https://example.com)", extensions: [lightEditorTheme, result.current] });
    const colored = [...view.contentDOM.querySelectorAll("span")].map((span) => span.textContent).join("|");
    view.destroy();

    expect(colored).toContain("Title");
    expect(colored).toContain("soft");
    expect(colored).toContain("site");
  });
});
