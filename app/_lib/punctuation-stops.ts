import { CharCategory, EditorSelection, Prec } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import type { Command } from "@codemirror/view";

// CodeMirror's word jump treats a run of punctuation as one stop, so `([...` takes one press. Here every punctuation character is a stop of its own.
function moveByWord(forward: boolean, extend: boolean): Command {
  return (view) => {
    const ranges = view.state.selection.ranges.map((range) => {
      const categorize = view.state.charCategorizer(range.head);
      const moved = view.moveByChar(range, forward, (first) => {
        let category = categorize(first);
        return (next) => {
          const nextCategory = categorize(next);
          if (category === CharCategory.Space) {
            category = nextCategory;
            return true;
          }
          if (category === CharCategory.Other) return false;
          return nextCategory === category;
        };
      });
      return extend ? EditorSelection.range(range.anchor, moved.head, moved.goalColumn, moved.bidiLevel ?? undefined) : moved;
    });
    view.dispatch({ selection: EditorSelection.create(ranges, view.state.selection.mainIndex), scrollIntoView: true, userEvent: "select" });
    return true;
  };
}

export const punctuationStops = Prec.high(
  keymap.of([
    { key: "Mod-ArrowLeft", mac: "Alt-ArrowLeft", run: moveByWord(false, false), shift: moveByWord(false, true), preventDefault: true },
    { key: "Mod-ArrowRight", mac: "Alt-ArrowRight", run: moveByWord(true, false), shift: moveByWord(true, true), preventDefault: true },
  ]),
);
