import { indentWithTab, isolateHistory } from "@codemirror/commands";
import { diagnosticCount, setDiagnostics } from "@codemirror/lint";
import { Annotation, Compartment, EditorState } from "@codemirror/state";
import type { Extension, StateEffect } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { basicSetup } from "codemirror";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { bottomSpace, escapeToPage, fillHeight, indentation, tabSwitchKeys } from "./editor-parts";
import { fileKind } from "./files";
import type { FileEntry } from "./files";
import { changedRange } from "./import-edits";
import { punctuationStops } from "./punctuation-stops";
import type { FileMap } from "./runner-types";
import { projectPath, relint, syncProjectFiles } from "./ts-editor";
import type { TypescriptService } from "./ts-editor";
import { useLanguage } from "./useLanguage";

const themeSlot = new Compartment();
const projectSlot = new Compartment();
const languageSlot = new Compartment();
const ExternalChange = Annotation.define<boolean>();

type SavedFile = { state: EditorState; scroll: StateEffect<unknown> };

type Options = {
  problem: string;
  files: FileEntry[];
  activeId: string;
  readFile: (id: string) => string;
  fileMap: FileMap;
  onChange: (id: string, text: string) => void;
  theme: Extension;
  wrap: boolean;
  typescript: TypescriptService | null;
};

// Keeps one EditorState per file in a single view, so undo history, selection, folds and scroll position survive switching files.
export function useFileEditorView({ problem, files, activeId, readFile, fileMap, onChange, theme, wrap, typescript }: Options) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const shown = useRef<string | null>(null);
  const saved = useRef(new Map<string, SavedFile>());
  // The last text of each file that the stored copy and the editor are known to agree on.
  const seen = useRef(new Map<string, string>());
  const applied = useRef(new Map<string, [Extension, Extension, Extension]>());
  const projectCache = useRef(new Map<string, Extension>());
  const base = useRef<Extension>([]);
  const onChangeRef = useRef(onChange);
  const fileMapRef = useRef(fileMap);
  const language = useLanguage(files.find((entry) => entry.id === activeId)?.name ?? "");

  useLayoutEffect(() => {
    onChangeRef.current = onChange;
    fileMapRef.current = fileMap;
  });

  useLayoutEffect(() => {
    const created = new EditorView({ parent: host.current ?? undefined });
    const stores = [saved.current, seen.current, applied.current];
    view.current = created;
    base.current = [
      EditorView.updateListener.of((update) => {
        const id = shown.current;
        if (!update.docChanged || id === null || update.transactions.some((transaction) => transaction.annotation(ExternalChange))) return;
        const text = update.state.doc.toString();
        seen.current.set(id, text);
        onChangeRef.current(id, text);
      }),
      fillHeight,
      basicSetup,
      keymap.of([indentWithTab]),
    ];
    return () => {
      created.destroy();
      view.current = null;
      shown.current = null;
      for (const store of stores) store.clear();
    };
  }, []);

  useLayoutEffect(() => {
    const current = view.current;
    const file = files.find((entry) => entry.id === activeId);
    if (!current || !file) return;

    const live = new Set(files.map((entry) => entry.id));
    for (const id of [...saved.current.keys(), ...seen.current.keys()]) {
      if (live.has(id)) continue;
      saved.current.delete(id);
      seen.current.delete(id);
      applied.current.delete(id);
    }

    const path = typescript && fileKind(file.name) === "script" ? projectPath(problem, file.name) : "";
    const projectKey = `${wrap}|${path}|${typescript?.run}`;
    let project = projectCache.current.get(projectKey);
    if (!project) {
      project = [wrap ? EditorView.lineWrapping : [], typescript && path ? typescript.extensionsFor(path) : []];
      projectCache.current.set(projectKey, project);
    }

    if (shown.current !== activeId) {
      const previous = shown.current;
      if (previous !== null && live.has(previous)) {
        saved.current.set(previous, { state: current.state, scroll: current.scrollSnapshot() });
      }
      const restored = saved.current.get(activeId);
      saved.current.delete(activeId);
      const focused = current.hasFocus;
      if (restored) {
        current.setState(restored.state);
        current.dispatch({ effects: restored.scroll });
      } else {
        const text = readFile(activeId);
        seen.current.set(activeId, text);
        applied.current.set(activeId, [theme, project, language]);
        current.setState(
          EditorState.create({
            doc: text,
            extensions: [base.current, themeSlot.of(theme), languageSlot.of(language), bottomSpace, indentation, punctuationStops, escapeToPage, tabSwitchKeys, projectSlot.of(project)],
          }),
        );
      }
      shown.current = activeId;
      if (focused) current.focus();
    }

    const config = applied.current.get(activeId);
    if (!config || config[0] !== theme || config[1] !== project || config[2] !== language) {
      applied.current.set(activeId, [theme, project, language]);
      current.dispatch({ effects: [themeSlot.reconfigure(theme), projectSlot.reconfigure(project), languageSlot.reconfigure(language)] });
      // With no type checking for this file, nothing would ever update or remove its old problems.
      if (!path && diagnosticCount(current.state) > 0) current.dispatch(setDiagnostics(current.state, []));
    }

    const text = readFile(activeId);
    if (seen.current.get(activeId) !== text) {
      seen.current.set(activeId, text);
      const shownText = current.state.doc.toString();
      // Its own undo step, so undo reverts an outside change such as an import rewrite without the typing around it.
      if (shownText !== text) {
        current.dispatch({ changes: changedRange(shownText, text), annotations: [ExternalChange.of(true), isolateHistory.of("full")] });
      }
    }
  }, [problem, files, activeId, readFile, theme, wrap, typescript, language]);

  const syncedWith = useRef<string | null>(null);

  // The editor sends the worker the shown file as it is typed, so the project is sent only for changes outside it.
  const outsideEdits = JSON.stringify(files.map((file) => [file.name, file.id === activeId ? null : fileMap[file.name]]));
  const typescriptRun = typescript?.run;
  useEffect(() => {
    // A restarted worker starts empty, so it is sent the project again.
    const sync = `${typescriptRun}\n${outsideEdits}`;
    let cancelled = false;
    void syncProjectFiles(problem, fileMapRef.current).then(() => {
      if (cancelled || syncedWith.current === sync) return;
      const hadSynced = syncedWith.current !== null;
      syncedWith.current = sync;
      if (hadSynced && view.current) relint(view.current);
    });
    return () => {
      cancelled = true;
    };
  }, [problem, outsideEdits, typescriptRun]);

  const getView = useCallback(() => view.current, []);

  return { host, getView };
}
