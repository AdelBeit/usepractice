import { useMemo } from "react";
import { useStore } from "zustand";
import { ENTRY_ID } from "./files";
import { layoutStore, readLayout, updateLayout } from "./tab-layout";
import { useFileList } from "./useFiles";

export function openFileTab(problem: string, id: string) {
  const { closedIds } = readLayout(problem);
  if (closedIds.includes(id)) updateLayout(problem, { closedIds: closedIds.filter((closed) => closed !== id) });
}

export function closeFileTab(problem: string, id: string) {
  const { closedIds } = readLayout(problem);
  if (!closedIds.includes(id)) updateLayout(problem, { closedIds: [...closedIds, id] });
}

export function setActiveFile(problem: string, id: string) {
  updateLayout(problem, { activeId: id });
}

export function setResultOpen(problem: string, open: boolean) {
  updateLayout(problem, { resultOpen: open });
}

// The tab to switch to when `key` closes: the nearest one on the left, else on the right.
export function neighborOf(order: string[], key: string): string | null {
  const index = order.indexOf(key);
  return order[index - 1] ?? order[index + 1] ?? null;
}

// `shownId` is the file the editor shows: the active file if its tab is open, else the first open tab, else null.
export function useTabState(problem: string) {
  const files = useFileList(problem);
  const store = layoutStore(problem);
  const closedIds = useStore(store, (layout) => layout.closedIds);
  const resultOpen = useStore(store, (layout) => layout.resultOpen);
  const savedId = useStore(store, (layout) => layout.activeId);
  const activeId = files.some((file) => file.id === savedId) ? savedId : ENTRY_ID;

  return useMemo(() => {
    const openFiles = files.filter((file) => !closedIds.includes(file.id));
    const shownId = openFiles.some((file) => file.id === activeId) ? activeId : (openFiles[0]?.id ?? null);
    return { files, openFiles, resultOpen, activeId, shownId };
  }, [files, closedIds, resultOpen, activeId]);
}
