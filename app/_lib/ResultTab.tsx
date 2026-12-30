"use client";

import type { ComponentType, ReactNode } from "react";
import { OVERLAY_ROW } from "./constants";
import type { StarterFile } from "./files";
import { OpenPreviewLink } from "./OpenPreviewLink";
import { previewPath } from "./problem-set";
import { ResultPanel } from "./ResultPanel";
import type { UserModule } from "./user-module";
import { useWorkspace } from "./WorkspaceContext";

type ResultTabProps = {
  problem: string;
  slug: string;
  editor?: { starter: StarterFile[]; Harness: ComponentType<{ userModule: UserModule }> };
  children?: ReactNode;
};

export function ResultTab({ problem, slug, editor, children }: ResultTabProps) {
  const active = useWorkspace((state) => state.view === "result");
  const set = useWorkspace((state) => state.problemSet.id);
  if (!editor) return children;

  return (
    <div className="relative h-full">
      <div className="h-full overflow-auto p-6 pt-12">
        <ResultPanel problem={problem} starter={editor.starter} active={active} Harness={editor.Harness} />
      </div>
      <div className={OVERLAY_ROW}>
        <OpenPreviewLink href={previewPath(set, slug)} label="Open in new tab" active={active} />
      </div>
    </div>
  );
}
