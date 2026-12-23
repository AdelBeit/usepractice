"use client";

import { memo } from "react";
import { CodeEditor } from "./CodeEditor";
import type { EditorActions } from "./CodeEditor";
import type { StarterFile } from "./files";
import { LiveSkeleton } from "./LiveSkeleton";
import { useTabState } from "./open-tabs";
import { useFiles, useHydrated } from "./useFiles";

type EditorPanelProps = {
  problem: string;
  starter: StarterFile[];
  wrap: boolean;
  registerActions: (actions: EditorActions | null) => void;
};

export const EditorPanel = memo(function EditorPanel({ problem, starter, wrap, registerActions }: EditorPanelProps) {
  const ready = useHydrated();
  const { files, readFile, writeFile, toFileMap } = useFiles(problem, starter);
  const { shownId, activeId } = useTabState(problem);
  const fileMap = toFileMap();

  return ready ? (
    <CodeEditor key={problem} problem={problem} files={files} activeId={shownId ?? activeId} readFile={readFile} fileMap={fileMap} onChange={writeFile} wrap={wrap} registerActions={registerActions} />
  ) : (
    <LiveSkeleton tall />
  );
});
