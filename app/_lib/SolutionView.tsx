"use client";

import { Check, Copy, ExternalLink } from "lucide-react";
import { useCommand } from "./command-registry";
import { copyText } from "./copy-text";
import { darkEditorTheme, lightEditorTheme } from "./editor-theme";
import { ShortcutHint, shortcutOf } from "./ShortcutHint";
import { useReadOnlyEditorView } from "./useReadOnlyEditorView";
import { useTheme } from "./useTheme";
import { useToast } from "./useToast";

const OVERLAY_BUTTON = "block rounded border border-current/30 bg-(--background) p-1.5 hover:border-current";

type SolutionViewProps = { code: string; wrap: boolean; active: boolean; previewHref: string };

export function SolutionView({ code, wrap, active, previewHref }: SolutionViewProps) {
  const { theme } = useTheme();
  const { host, getView } = useReadOnlyEditorView({ code, wrap, theme: theme.mode === "dark" ? darkEditorTheme : lightEditorTheme });
  const { show, node, ok } = useToast();

  async function copy() {
    const copied = await copyText(getView()?.state.doc.toString() ?? code);
    show(copied ? "content copied" : "could not copy", copied);
  }

  useCommand(
    "copySolution",
    () => {
      const current = getView();
      if (!current) return false;
      current.dispatch({ selection: { anchor: 0, head: current.state.doc.length } });
      void copy();
    },
    active,
  );

  return (
    <section aria-label="Solution" className="relative h-full overflow-hidden">
      <div ref={host} className="h-full" />
      <div className="absolute right-5 top-3 z-10 flex gap-2">
        <a href={previewHref} target="_blank" rel="noopener" aria-label="Run solution in a new tab" title="Run solution in a new tab" className={OVERLAY_BUTTON}>
          <ExternalLink aria-hidden="true" className="size-4" />
        </a>
        <button type="button" onClick={() => void copy()} aria-label="Copy solution" title={`Copy solution (${shortcutOf("copySolution")} outside the editor)`} className={`relative ${OVERLAY_BUTTON}`}>
          {ok ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
          <ShortcutHint command="copySolution" className="absolute right-0 top-full mt-1" />
        </button>
      </div>
      {node}
    </section>
  );
}
