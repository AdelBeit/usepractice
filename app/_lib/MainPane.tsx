"use client";

import { useId, useRef } from "react";
import type { ComponentType, ReactNode, Ref } from "react";
import { useCommand } from "./command-registry";
import { EditorTab, EditorTabButtons } from "./EditorTab";
import { EmptyTabs } from "./EmptyTabs";
import { ENTRY_ID, NO_STARTER } from "./files";
import type { StarterFile } from "./files";
import { closeFileTab, neighborOf, setActiveFile, setResultOpen, useTabState } from "./open-tabs";
import { ResultTab, ResultTabButtons } from "./ResultTab";
import type { SolutionFile } from "./solution-files";
import { SolutionTab, SolutionTabButtons } from "./SolutionTab";
import { TabBar, tabDomId } from "./TabBar";
import type { TabItem } from "./TabButton";
import { useOpenFile } from "./useOpenFile";
import type { UserModule } from "./user-module";
import { useWorkspace } from "./WorkspaceContext";

export type MainPaneProps = {
  problem: string;
  slug: string;
  solutionFiles: SolutionFile[];
  editor?: { starter: StarterFile[]; Harness: ComponentType<{ userModule: UserModule }> };
  children?: ReactNode;
};

const RESULT = "result";
const SOLUTION = "solution";

function Panel({ id, labelledBy, shown, className = "", panelRef, children }: { id: string; labelledBy?: string; shown: boolean; className?: string; panelRef?: Ref<HTMLDivElement>; children: ReactNode }) {
  return (
    <div ref={panelRef} id={id} role="tabpanel" aria-labelledby={labelledBy} hidden={!shown} className={`h-[calc(100vh-2.5rem)] ${className}`}>
      {children}
    </div>
  );
}

export function MainPane({ problem, slug, solutionFiles, editor, children }: MainPaneProps) {
  const idPrefix = useId();
  const view = useWorkspace((state) => state.view);
  const selectView = useWorkspace((state) => state.selectView);
  const solutionTabs = useWorkspace((state) => state.solutionTabs);
  const solutionId = useWorkspace((state) => state.solutionId);
  const openSolution = useWorkspace((state) => state.openSolution);
  const closeSolution = useWorkspace((state) => state.closeSolution);
  const { files, openFiles, resultOpen, shownId } = useTabState(problem);
  const editorPanel = useRef<HTMLDivElement>(null);
  const openFile = useOpenFile(problem);

  const editorPanelId = `${idPrefix}-editor-panel`;
  const resultPanelId = `${idPrefix}-result-panel`;
  const solutionPanelId = `${idPrefix}-solution-panel`;
  const fileTabs = editor ? openFiles : [];
  const resultShown = !editor || resultOpen;
  const editorShowing = view === "editor" && shownId !== null;
  const entryName = files.find((file) => file.id === ENTRY_ID)?.name ?? "";
  const solutionOpen = solutionTabs.flatMap((id) => solutionFiles.filter((file) => file.id === id));
  const shownSolution = solutionOpen.find((file) => file.id === solutionId) ?? null;

  function focusEditor() {
    setTimeout(() => editorPanel.current?.querySelector<HTMLElement>(".cm-content")?.focus(), 50);
  }

  function showFile(id: string) {
    setActiveFile(problem, id);
    selectView("editor");
  }

  // Drills have no editor and do not remember their tabs.
  function openResult() {
    if (editor) setResultOpen(problem, true);
    selectView(RESULT);
  }

  function goTo(key: string | null) {
    if (key === null) return;
    if (key === RESULT) selectView(RESULT);
    else if (solutionOpen.some((file) => file.id === key)) openSolution(key);
    else showFile(key);
  }

  function tabOrder() {
    return [...fileTabs.map((file) => file.id), ...(resultShown ? [RESULT] : []), ...solutionOpen.map((file) => file.id)];
  }

  function closeFile(id: string) {
    const next = editorShowing && id === shownId ? neighborOf(tabOrder(), id) : null;
    closeFileTab(problem, id);
    goTo(next);
  }

  function closeResult() {
    const next = view === RESULT ? neighborOf(tabOrder(), RESULT) : null;
    setResultOpen(problem, false);
    goTo(next);
  }

  function closeSolutionTab(id: string) {
    const next = view === SOLUTION && id === shownSolution?.id ? neighborOf(tabOrder(), id) : null;
    closeSolution(id);
    goTo(next);
  }

  const tabs: TabItem[] = fileTabs.map((file) => ({
    key: file.id,
    label: file.name,
    panelId: editorPanelId,
    selected: editorShowing && file.id === shownId,
    onSelect: () => showFile(file.id),
    onClose: () => closeFile(file.id),
    command: editor && file.id === shownId ? "openEditor" : undefined,
  }));
  if (resultShown) {
    tabs.push({ key: RESULT, label: "Result", panelId: resultPanelId, selected: view === RESULT, onSelect: () => selectView(RESULT), onClose: editor ? closeResult : undefined, command: "openResult" });
  }
  for (const file of solutionOpen) {
    tabs.push({
      key: file.id,
      label: file.name,
      panelId: solutionPanelId,
      selected: view === SOLUTION && file.id === shownSolution?.id,
      onSelect: () => openSolution(file.id),
      onClose: () => closeSolutionTab(file.id),
      readOnly: true,
    });
  }

  function stepTab(step: number) {
    const current = tabs.findIndex((tab) => tab.selected);
    const next = tabs[current < 0 ? (step > 0 ? 0 : tabs.length - 1) : (current + step + tabs.length) % tabs.length];
    next.onSelect();
    if (next.panelId === editorPanelId) focusEditor();
  }

  useCommand("previousTab", () => stepTab(-1), tabs.length > 1);
  useCommand("nextTab", () => stepTab(1), tabs.length > 1);
  useCommand(
    "openEditor",
    () => {
      openFile(shownId ?? ENTRY_ID);
      focusEditor();
    },
    Boolean(editor),
  );
  useCommand("openResult", openResult);

  const emptyShown = Boolean(editor) && ((view === "editor" && shownId === null) || (view === RESULT && !resultOpen) || (view === SOLUTION && shownSolution === null));
  const actions = editorShowing ? (
    <EditorTabButtons problem={problem} starter={editor?.starter ?? NO_STARTER} fileId={shownId} />
  ) : view === RESULT && editor && resultOpen ? (
    <ResultTabButtons slug={slug} />
  ) : view === SOLUTION && shownSolution ? (
    <SolutionTabButtons />
  ) : null;

  return (
    <main className="flex min-w-0 flex-1 flex-col">
      <TabBar idPrefix={idPrefix} tabs={tabs} actions={actions} />
      {editor ? (
        <Panel id={editorPanelId} labelledBy={shownId === null ? undefined : tabDomId(idPrefix, shownId)} shown={editorShowing} panelRef={editorPanel}>
          <EditorTab problem={problem} starter={editor.starter} />
        </Panel>
      ) : null}
      {resultShown ? (
        <Panel id={resultPanelId} labelledBy={tabDomId(idPrefix, RESULT)} shown={view === RESULT} className="overflow-auto p-6">
          <ResultTab problem={problem} editor={editor}>
            {children}
          </ResultTab>
        </Panel>
      ) : null}
      {shownSolution ? (
        <Panel id={solutionPanelId} labelledBy={tabDomId(idPrefix, shownSolution.id)} shown={view === SOLUTION}>
          <SolutionTab slug={slug} code={shownSolution.text} />
        </Panel>
      ) : null}
      {emptyShown ? <EmptyTabs entryName={entryName} onOpenEntry={() => openFile(ENTRY_ID)} onOpenResult={openResult} /> : null}
    </main>
  );
}
