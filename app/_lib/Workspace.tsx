"use client";

import type { ReactNode } from "react";
import { NO_STARTER } from "./files";
import type { SolutionText } from "./files";
import { IconRail } from "./IconRail";
import { MainPane } from "./MainPane";
import type { MainPaneProps } from "./MainPane";
import { problemKey } from "./problem-set";
import type { ProblemSet } from "./problem-set";
import { RuntimeTailwind } from "./RuntimeTailwind";
import { SidePane } from "./SidePane";
import type { SidePaneProps } from "./SidePane";
import { toSolutionFiles } from "./solution-files";
import { registerStarter } from "./useFiles";
import { useWorkspace, WorkspaceProvider } from "./WorkspaceContext";
import type { SidePanel } from "./WorkspaceContext";

type WorkspaceProps = SidePaneProps & Omit<MainPaneProps, "solutionFiles" | "problem" | "slug"> & { set: ProblemSet; initialHidden: boolean; initialPanel?: SidePanel; solution?: SolutionText[] };

function Panes({ children }: { children: ReactNode }) {
  const hidden = useWorkspace((state) => state.hidden);

  return (
    <div className={`problem-workspace practice-grain relative flex bg-(--background) ${hidden ? "h-screen overflow-hidden" : "min-h-screen flex-col lg:h-screen lg:flex-row lg:overflow-hidden"}`}>
      {children}
    </div>
  );
}

export function Workspace({ set, initialHidden, initialPanel = "readme", solution, editor, children, ...side }: WorkspaceProps) {
  const solutionFiles = editor ? toSolutionFiles(solution) : [];
  const problem = problemKey(set.id, side.slug);
  registerStarter(problem, editor?.starter ?? NO_STARTER);

  return (
    <WorkspaceProvider
      problemSet={set}
      initialHidden={initialHidden}
      initialView={editor ? "editor" : "result"}
      initialPanel={initialPanel}
      rememberSlug={editor ? side.slug : undefined}
    >
      <Panes>
        <IconRail problem={problem} hasFiles={Boolean(editor)} hasSolution={solutionFiles.length > 0} />
        <SidePane {...side} problem={problem} hasFiles={Boolean(editor)} starter={editor?.starter ?? NO_STARTER} solutionFiles={solutionFiles} />
        {editor ? <RuntimeTailwind /> : null}
        <MainPane problem={problem} slug={side.slug} solutionFiles={solutionFiles} editor={editor}>
          {children}
        </MainPane>
      </Panes>
    </WorkspaceProvider>
  );
}
