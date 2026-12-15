import { javascript } from "@codemirror/lang-javascript";
import { indentUnit } from "@codemirror/language";
import { EditorState, Prec } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { TAB_SWITCH_SHORTCUTS } from "./shortcut-list";

export const language = javascript({ jsx: true, typescript: true });

export const fillHeight = EditorView.theme({ "&": { height: "100%" }, "& .cm-scroller": { height: "100% !important" } });

export const bottomSpace = EditorView.theme({ ".cm-content": { paddingBottom: "2.7rem" } });

export const indentation = Prec.high([indentUnit.of("   "), EditorState.tabSize.of(3)]);

// Hands the keyboard back to the page, where the single-key shortcuts work.
export const escapeToPage = keymap.of([
  {
    key: "Escape",
    run: (view) => {
      view.contentDOM.blur();
      return true;
    },
  },
]);

// Stops CodeMirror's indent bindings from taking these keys, which switch tabs on the page.
export const tabSwitchKeys = Prec.highest(
  keymap.of(TAB_SWITCH_SHORTCUTS.map(({ editorKey }) => ({ key: editorKey, run: () => true }))),
);
