"use client";

import { WrapText } from "lucide-react";
import { previewPath, SOLUTION_SOURCE } from "./problem-set";
import { ShortcutHint, useShortcutOf } from "./ShortcutHint";
import { SolutionView } from "./SolutionView";
import { useWordWrap } from "./useWordWrap";
import { useWorkspace } from "./WorkspaceContext";

export function SolutionTabButtons() {
  const shortcutOf = useShortcutOf();
  const [wrap, toggleWrap] = useWordWrap();

  return (
    <button
      type="button"
      onClick={toggleWrap}
      aria-pressed={wrap}
      title={`Word wrap (${shortcutOf("toggleWrap")})`}
      aria-label="Word wrap"
      className={`relative inline-flex items-center gap-2 whitespace-nowrap rounded border px-3 py-1 hover:border-current ${wrap ? "border-current bg-current/10" : "border-current/30"}`}
    >
      <WrapText aria-hidden="true" className="size-4" />
      <span className="max-sm:hidden">Word wrap</span>
      <ShortcutHint command="toggleWrap" className="right-full top-1/2 mr-1 -translate-y-1/2" />
    </button>
  );
}

export function SolutionTab({ slug, code }: { slug: string; code: string }) {
  const active = useWorkspace((state) => state.view === "solution");
  const [wrap] = useWordWrap();
  const set = useWorkspace((state) => state.problemSet.id);

  return <SolutionView code={code} wrap={wrap} active={active} previewHref={previewPath(set, slug, SOLUTION_SOURCE)} />;
}
