"use client";

import { ExternalLink } from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import type { StarterFile } from "./files";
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

  return (
    <a
      href={previewPath(set, slug)}
      target="_blank"
      rel="noopener"
      title="Open in new tab"
      aria-label="Open in new tab"
      className="inline-flex items-center gap-2 whitespace-nowrap rounded border border-current/30 px-3 py-1 hover:border-current"
    >
      <ExternalLink aria-hidden="true" className="size-4" />
      <span className="max-sm:hidden">Open in new tab</span>
    </a>
  );
}

export function ResultTab({ problem, editor, children }: ResultTabProps) {
  const active = useWorkspace((state) => state.view === "result");

  return editor ? <ResultPanel problem={problem} starter={editor.starter} active={active} Harness={editor.Harness} /> : children;
}
