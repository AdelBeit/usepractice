import { useCallback } from "react";
import { openFileTab, setActiveFile } from "./open-tabs";
import { useWorkspace } from "./WorkspaceContext";

export function useOpenFile(problem: string) {
  const selectView = useWorkspace((state) => state.selectView);

  return useCallback(
    (id: string) => {
      openFileTab(problem, id);
      setActiveFile(problem, id);
      selectView("editor");
    },
    [problem, selectView],
  );
}
