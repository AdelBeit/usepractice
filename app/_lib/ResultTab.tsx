"use client";

import type { ComponentType, ReactNode } from "react";
import type { StarterFile } from "./files";
import { OpenPreviewLink } from "./OpenPreviewLink";
import { previewPath } from "./problem-set";
import { ResultPanel } from "./ResultPanel";
import type { UserModule } from "./user-module";
import { useWorkspace } from "./WorkspaceContext";

type ResultTabProps = {
  problem: string;
  editor?: { starter: StarterFile[]; Harness: ComponentType<{ userModule: UserModule }> };
  children?: ReactNode;
};

export function ResultTabButtons({ slug }: { slug: string }) {
  const set = useWorkspace((state) => state.problemSet.id);

  return <OpenPreviewLink href={previewPath(set, slug)} label="Open in new tab" />;
}

export function ResultTab({ problem, editor, children }: ResultTabProps) {
  const active = useWorkspace((state) => state.view === "result");

  return editor ? <ResultPanel problem={problem} starter={editor.starter} active={active} Harness={editor.Harness} /> : children;
}
