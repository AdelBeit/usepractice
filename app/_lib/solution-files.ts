import type { SolutionText } from "./files";
import { setActiveFile, useTabState } from "./open-tabs";
import { useWorkspace } from "./WorkspaceContext";

// Read-only copies of the problem's solution. They live apart from the learner's files, so the runner, the TS worker, Reset and the preview never see them.
export type SolutionFile = { id: string; name: string; text: string };

export function toSolutionFiles(solution: SolutionText[] | undefined): SolutionFile[] {
  return (solution ?? []).map(({ name, text }) => ({ id: `solution:${name}`, name: `solution/${name}`, text }));
}

// Hiding closes every solution tab. If one was showing, the view moves to the tab left of them: Result, else the last open file.
export function useHideSolution(slug: string) {
  const { openFiles, resultOpen } = useTabState(slug);
  const showingSolution = useWorkspace((state) => state.view === "solution");
  const hideSolution = useWorkspace((state) => state.hideSolution);

  return () => {
    const lastFile = openFiles.at(-1);
    if (showingSolution && !resultOpen && lastFile) setActiveFile(slug, lastFile.id);
    hideSolution(resultOpen ? "result" : "editor");
  };
}
