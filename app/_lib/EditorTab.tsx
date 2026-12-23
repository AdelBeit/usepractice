"use client";

import { useCallback, useRef } from "react";
import type { EditorActions } from "./CodeEditor";
import { useCommand } from "./command-registry";
import { EditorPanel } from "./EditorPanel";
import type { StarterFile } from "./files";
import { useTabState } from "./open-tabs";
import { resetProblem } from "./reset-problem";
import { ResetControl } from "./ResetControl";
import { touchSaved, useHydrated } from "./useFiles";
import { useWordWrap } from "./useWordWrap";
import { useWorkspace } from "./WorkspaceContext";

type EditorTabProps = { problem: string; starter: StarterFile[] };

export function EditorTabButtons({ problem, starter, fileId }: EditorTabProps & { fileId: string }) {
  const ready = useHydrated();

  return ready ? <ResetControl problem={problem} starter={starter} fileId={fileId} /> : null;
}

export function EditorTab({ problem, starter }: EditorTabProps) {
  const viewIsEditor = useWorkspace((state) => state.view === "editor");
  const { shownId } = useTabState(problem);
  const editorOpen = viewIsEditor && shownId !== null;
  const [wrap, toggleWrap] = useWordWrap();
  const editorActions = useRef<EditorActions | null>(null);
  const registerActions = useCallback((actions: EditorActions | null) => {
    editorActions.current = actions;
  }, []);

  useCommand("saveCode", () => {
    // Changes are already saved as you type, so saving formats the code and stops the browser's save dialog.
    void (editorActions.current?.format({ quiet: true }) ?? Promise.resolve()).then(touchSaved);
  });
  useCommand("formatCode", () => {
    if (editorOpen) void editorActions.current?.format();
  });
  useCommand("toggleWrap", () => toggleWrap());
  useCommand("resetProblem", () => resetProblem(problem));

  return <EditorPanel problem={problem} starter={starter} wrap={wrap} registerActions={registerActions} />;
}
