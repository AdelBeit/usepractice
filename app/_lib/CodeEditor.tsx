"use client";

import { Paintbrush, Play } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { runCommand, useCommand } from "./command-registry";
import { OVERLAY_BUTTON, OVERLAY_ROW } from "./constants";
import { darkEditorTheme, lightEditorTheme } from "./editor-theme";
import type { FileEntry } from "./files";
import { formatCode } from "./format-code";
import { useKeyLabel } from "./key-labels";
import { ENTRY_FILE } from "./runner-types";
import type { FileMap } from "./runner-types";
import { COMMANDS } from "./shortcut-list";
import { ShortcutHint, useShortcutOf } from "./ShortcutHint";
import { loadTypescript, restartTypescript, typescriptStopped, useTypeFilesMissing, useTypescriptDeaths, useTypescriptRun } from "./ts-editor";
import type { TypescriptService } from "./ts-editor";
import { useFileEditorView } from "./useFileEditorView";
import { useTheme } from "./useTheme";
import { useToast } from "./useToast";

export type EditorActions = { format: (options?: { quiet?: boolean }) => Promise<void> };

export function CodeEditor({
  problem,
  files,
  activeId,
  readFile,
  fileMap,
  onChange,
  wrap,
  registerActions,
}: {
  problem: string;
  files: FileEntry[];
  activeId: string;
  readFile: (id: string) => string;
  fileMap: FileMap;
  onChange: (id: string, text: string) => void;
  wrap: boolean;
  registerActions: (actions: EditorActions | null) => void;
}) {
  const [typescript, setTypescript] = useState<TypescriptService | null>(null);
  const typescriptRun = useTypescriptRun();
  const stopped = typescriptStopped(useTypescriptDeaths());
  const typeFilesMissing = useTypeFilesMissing();
  const keyLabel = useKeyLabel();
  const shortcutOf = useShortcutOf();
  const restartHint = `Run "${COMMANDS.restartTypeChecker.label}" from the command palette (${keyLabel("Ctrl/Cmd+Shift+P")})`;
  const stoppedMessage = typeFilesMissing
    ? `Type checking is off because its type files did not load. ${restartHint} to request them again.`
    : `Type checking stopped. ${restartHint} to restart it.`;
  const { theme } = useTheme();
  const { show, node } = useToast();
  const { host, getView } = useFileEditorView({
    problem,
    files,
    activeId,
    readFile,
    fileMap,
    onChange,
    theme: theme.mode === "dark" ? darkEditorTheme : lightEditorTheme,
    wrap,
    typescript: typescript?.run === typescriptRun ? typescript : null,
  });

  useCommand("restartTypeChecker", () => {
    restartTypescript();
    show("restarting type checker");
  });
  const activeName = files.find((file) => file.id === activeId)?.name ?? ENTRY_FILE;

  const format = useCallback(
    async ({ quiet = false } = {}) => {
      const current = getView();
      if (!current) return;
      const before = current.state.doc.toString();
      try {
        const { text, cursor } = await formatCode(before, current.state.selection.main.head, activeName);
        if (current.state.doc.toString() !== before) return;
        if (text !== before) {
          current.dispatch({ changes: { from: 0, to: before.length, insert: text }, selection: { anchor: cursor } });
        }
        if (!quiet) show("formatted");
      } catch {
        if (!quiet) show("could not format", false);
      }
    },
    [show, getView, activeName],
  );

  useEffect(() => {
    registerActions({ format });
    return () => registerActions(null);
  }, [format, registerActions]);

  useEffect(() => {
    if (stopped) return;
    let cancelled = false;
    loadTypescript().then(
      (service) => {
        if (!cancelled) setTypescript(service);
      },
      (error) => console.error("TypeScript service did not start", error),
    );
    return () => {
      cancelled = true;
    };
  }, [typescriptRun, stopped]);

  return (
    <section aria-label="Editor" className="relative flex h-full flex-col overflow-hidden">
      <div ref={host} className="min-h-0 flex-1" />
      <div role="status">{stopped ? <p className="border-t border-current/20 px-4 py-2 text-sm">{stoppedMessage}</p> : null}</div>
      <div className={OVERLAY_ROW}>
        <button type="button" onClick={() => runCommand("openResult")} aria-label="Open the result" title={`Open the result (${shortcutOf("openResult")})`} className={`relative ${OVERLAY_BUTTON}`}>
          <Play aria-hidden="true" className="size-4" />
          <ShortcutHint command="openResult" className="absolute right-full top-1/2 mr-1 -translate-y-1/2" />
        </button>
        <button type="button" onClick={() => void format()} aria-label="Format code" title={`Format code (${shortcutOf("formatCode")})`} className={`relative ${OVERLAY_BUTTON}`}>
          <Paintbrush aria-hidden="true" className="size-4" />
          <ShortcutHint command="formatCode" className="absolute right-0 top-full mt-1" />
        </button>
      </div>
      {node}
    </section>
  );
}
