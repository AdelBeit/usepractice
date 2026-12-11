import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { bracketMatching, defaultHighlightStyle, foldKeymap, indentOnInput, syntaxHighlighting } from "@codemirror/language";
import { lintKeymap } from "@codemirror/lint";
import { highlightSelectionMatches, searchKeymap } from "@codemirror/search";
import { Compartment, EditorState, Transaction } from "@codemirror/state";
import type { Extension } from "@codemirror/state";
import { drawSelection, dropCursor, EditorView, highlightSpecialChars, keymap, lineNumbers, rectangularSelection } from "@codemirror/view";
import { useCallback, useLayoutEffect, useRef } from "react";
import { bottomSpace, escapeToPage, fillHeight, indentation, language, tabSwitchKeys } from "./editor-parts";

// CodeMirror's basic setup without the fold gutter, active line highlights or crosshair cursor.
const setup: Extension = [
  lineNumbers(),
  highlightSpecialChars(),
  history(),
  drawSelection(),
  dropCursor(),
  EditorState.allowMultipleSelections.of(true),
  indentOnInput(),
  syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
  bracketMatching(),
  closeBrackets(),
  autocompletion(),
  rectangularSelection(),
  highlightSelectionMatches(),
  keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, ...foldKeymap, ...completionKeymap, ...lintKeymap]),
  keymap.of([indentWithTab]),
];

const themeSlot = new Compartment();
const wrapSlot = new Compartment();

export function useReadOnlyEditorView({ code, theme, wrap }: { code: string; theme: Extension; wrap: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);

  useLayoutEffect(() => {
    const created = new EditorView({
      parent: host.current ?? undefined,
      state: EditorState.create({
        extensions: [
          fillHeight,
          setup,
          themeSlot.of([]),
          EditorState.readOnly.of(true),
          language,
          bottomSpace,
          indentation,
          escapeToPage,
          tabSwitchKeys,
          wrapSlot.of([]),
        ],
      }),
    });
    view.current = created;
    return () => {
      created.destroy();
      view.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    const current = view.current;
    if (!current || current.state.doc.toString() === code) return;
    current.dispatch({
      changes: { from: 0, to: current.state.doc.length, insert: code },
      annotations: Transaction.addToHistory.of(false),
    });
  }, [code]);

  useLayoutEffect(() => {
    view.current?.dispatch({ effects: [themeSlot.reconfigure(theme), wrapSlot.reconfigure(wrap ? EditorView.lineWrapping : [])] });
  }, [theme, wrap]);

  const getView = useCallback(() => view.current, []);

  return { host, getView };
}
