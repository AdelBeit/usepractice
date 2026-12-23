"use client";

import { FilePlus, FolderPlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { ContextMenu } from "./ContextMenu";
import { fileMenuItems } from "./file-menu";
import { ancestorsOf, basename, buildRows, folderKey, rowAfterRemoval, stemRange } from "./file-tree";
import type { NewEntry, TreeEdit, TreeRow } from "./file-tree";
import { FileNameInput } from "./FileNameInput";
import type { NameSource } from "./FileNameInput";
import { ENTRY_ID, isInside, renamedPath } from "./files";
import type { StarterFile } from "./files";
import { FileTree } from "./FileTree";
import type { ProjectSnapshot } from "./import-edits";
import { neighborOf, setActiveFile, useTabState } from "./open-tabs";
import { updateImportsAfterRename } from "./rename-imports";
import { ResetProblemButton } from "./ResetProblemButton";
import type { SolutionFile } from "./solution-files";
import { readProject, useFileActions, useFileList, useFolderList } from "./useFiles";
import { useOpenFile } from "./useOpenFile";
import { useWorkspace } from "./WorkspaceContext";

type MenuState = { x: number; y: number; rowKey: string | null; returnTo: HTMLElement | null };

const HEADER_BUTTON = "rounded border border-current/30 p-1.5 hover:border-current";

const rowSelector = (key: string) => `[data-row-key="${CSS.escape(key)}"][tabindex]`;

function without(set: ReadonlySet<string>, paths: string[]) {
  if (!paths.some((path) => set.has(path))) return set;
  const next = new Set(set);
  for (const path of paths) next.delete(path);
  return next;
}

// Carries the collapsed folders inside `from` over to their new paths under `to`.
function moved(set: ReadonlySet<string>, from: string, to: string) {
  return new Set([...set].map((path) => (path === from || isInside(path, from) ? to + path.slice(from.length) : path)));
}

function toggled(set: ReadonlySet<string>, path: string) {
  const next = new Set(set);
  if (!next.delete(path)) next.add(path);
  return next;
}

type FilesPanelProps = { problem: string; starter: StarterFile[]; focusRequest: number; solutionFiles: SolutionFile[] };

export function FilesPanel({ problem, starter, focusRequest, solutionFiles }: FilesPanelProps) {
  const files = useFileList(problem);
  const folders = useFolderList(problem);
  const { addFile, renameFile, removeFile, addFolder, renameFolder, removeFolder } = useFileActions(problem);
  const { openFiles, activeId, shownId } = useTabState(problem);
  const openFile = useOpenFile(problem);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set());
  const [edit, setEdit] = useState<TreeEdit | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [deleted, setDeleted] = useState<{ message: string; focusKey: string } | null>(null);
  const [importsMessage, setImportsMessage] = useState<string | null>(null);
  const tree = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<string | null>(null);
  // The row a new file or folder was started from, which gets focus back if it is cancelled.
  const [newOrigin, setNewOrigin] = useState<string | null>(null);
  const solutionShown = useWorkspace((state) => state.solutionShown);
  const selectedSolutionId = useWorkspace((state) => (state.view === "solution" ? state.solutionId : null));
  const openSolution = useWorkspace((state) => state.openSolution);
  const [solutionCollapsed, setSolutionCollapsed] = useState<ReadonlySet<string>>(() => new Set());
  const solutionTree = useRef<HTMLDivElement>(null);

  const rows = buildRows({ files, folders }, collapsed, edit);
  const solutionRows = solutionShown ? buildRows({ files: solutionFiles }, solutionCollapsed) : [];

  useEffect(() => {
    const key = pendingFocus.current;
    if (key === null) return;
    pendingFocus.current = null;
    tree.current?.querySelector<HTMLElement>(key ? rowSelector(key) : '[tabindex="0"]')?.focus();
  });

  useEffect(() => {
    if (deleted) tree.current?.querySelector<HTMLElement>(rowSelector(deleted.focusKey))?.focus();
  }, [deleted]);

  useEffect(() => {
    if (focusRequest > 0) tree.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [focusRequest]);

  function expand(paths: string[]) {
    setCollapsed((current) => without(current, paths));
  }

  function toggle(path: string) {
    setCollapsed((current) => toggled(current, path));
  }

  function startNew(folder: string, origin: string | null, creates: NewEntry) {
    setNewOrigin(origin);
    if (folder) expand([...ancestorsOf(folder), folder]);
    setEdit({ kind: "new", folder, creates });
    setError(null);
  }

  function startRename(id: string) {
    if (id === ENTRY_ID) return;
    setEdit({ kind: "rename", id });
    setError(null);
  }

  function startFolderRename(path: string) {
    setEdit({ kind: "rename-folder", path });
    setError(null);
  }

  function renameRow(row: TreeRow) {
    if (row.kind === "folder") startFolderRename(row.path);
    else if (row.kind === "file") startRename(row.id);
  }

  // Runs after the rename has happened. The status is cleared first, so the same message is announced again.
  function rewriteImports(before: ProjectSnapshot, from: string, to: string) {
    setDeleted(null);
    setImportsMessage(null);
    void updateImportsAfterRename(problem, starter, before, from, to).then((count) => {
      if (count > 0) setImportsMessage(`Updated imports in ${count} ${count === 1 ? "file" : "files"}`);
    });
  }

  function deleteFile(id: string) {
    const name = files.find((file) => file.id === id)?.name ?? "";
    const result = removeFile(id);
    if (!result.ok) return;
    setImportsMessage(null);
    if (id === activeId) setActiveFile(problem, neighborOf(openFiles.map((file) => file.id), id) ?? ENTRY_ID);
    setDeleted({ message: `Deleted ${name}`, focusKey: rowAfterRemoval(rows, buildRows(result, collapsed), id) ?? ENTRY_ID });
  }

  function deleteFolder(path: string) {
    const result = removeFolder(path);
    if (!result.ok) return;
    setImportsMessage(null);
    const removed = new Set(result.removedIds);
    if (removed.has(activeId)) {
      const remaining = openFiles.map((file) => file.id).filter((id) => id === activeId || !removed.has(id));
      setActiveFile(problem, neighborOf(remaining, activeId) ?? ENTRY_ID);
    }
    const nextCollapsed = new Set([...collapsed].filter((folder) => folder !== path && !isInside(folder, path)));
    setCollapsed(nextCollapsed);
    const count = removed.size;
    const message = count === 0 ? `Deleted folder ${path}` : `Deleted folder ${path} and ${count} ${count === 1 ? "file" : "files"}`;
    setDeleted({ message, focusKey: rowAfterRemoval(rows, buildRows(result, nextCollapsed), folderKey(path)) ?? ENTRY_ID });
  }

  // `focusKey` is null when focus should stay where it is, and "" for the tree's current row.
  function finish(focusKey: string | null) {
    pendingFocus.current = focusKey;
    setEdit(null);
    setError(null);
  }

  function cancel() {
    if (edit?.kind === "rename") finish(edit.id);
    else if (edit?.kind === "rename-folder") finish(folderKey(edit.path));
    else finish(newOrigin ?? "");
  }

  // Enter keeps the input open on an invalid name. A blur drops it and leaves focus where the user clicked or tabbed.
  function submit(value: string, source: NameSource): boolean {
    if (!edit) return true;
    const fromKeyboard = source === "enter";
    // A rename edits only the name, so `value` is the full path for new items and the last part for renamed ones.
    const current = edit.kind === "rename" ? (files.find((file) => file.id === edit.id)?.name ?? "") : edit.kind === "rename-folder" ? edit.path : null;
    const unchanged = edit.kind !== "new" ? basename(current ?? "") : edit.folder ? `${edit.folder}/` : "";
    if (value === "" || value === unchanged) {
      if (fromKeyboard) cancel();
      else finish(null);
      return true;
    }

    const before = edit.kind === "new" ? null : readProject(problem, starter);
    const result =
      edit.kind === "rename"
        ? renameFile(edit.id, value)
        : edit.kind === "rename-folder"
          ? renameFolder(edit.path, value)
          : edit.creates === "folder"
            ? addFolder(value)
            : addFile(value);
    if (!result.ok) {
      if (!fromKeyboard) {
        finish(null);
        return true;
      }
      setError(result.error);
      return false;
    }
    const path = current !== null ? renamedPath(current, value) : value;
    if (before && current) rewriteImports(before, current, path);

    if (edit.kind === "rename-folder") {
      const from = edit.path;
      setCollapsed((paths) => moved(paths, from, path));
      finish(fromKeyboard ? folderKey(path) : null);
      return true;
    }
    if (edit.kind === "new" && edit.creates === "folder") {
      expand([...ancestorsOf(value), value]);
      finish(fromKeyboard ? folderKey(value) : null);
      return true;
    }

    const id = edit.kind === "rename" ? edit.id : "id" in result ? result.id : "";
    expand(ancestorsOf(path));
    finish(fromKeyboard ? id : null);
    if (edit.kind === "new") openFile(id);
    return true;
  }

  function openMenuAt(x: number, y: number, row: HTMLElement | null) {
    setMenu({ x, y, rowKey: row?.dataset.rowKey ?? null, returnTo: row ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null) });
  }

  function onContextMenu(event: MouseEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    // The name input keeps the browser's menu, for cut, copy and paste. Solution files are read-only, so they have no menu of their own.
    if (target.tagName === "INPUT" || solutionTree.current?.contains(target)) return;
    event.preventDefault();
    const row = target.closest<HTMLElement>("[data-row-key][tabindex]");
    row?.focus({ preventScroll: true });
    openMenuAt(event.clientX, event.clientY, row);
  }

  function onMenuKey(_row: TreeRow, element: HTMLElement) {
    const rect = element.getBoundingClientRect();
    openMenuAt(rect.left + 16, rect.bottom, element);
  }

  function closeMenu(restoreFocus: boolean) {
    if (restoreFocus && menu?.returnTo?.isConnected) menu.returnTo.focus({ preventScroll: true });
    setMenu(null);
  }

  function renderInput(row: TreeRow) {
    const initial = row.kind === "new" ? (row.folder ? `${row.folder}/` : "") : row.name;
    const selection: [number, number] = row.kind === "new" ? [initial.length, initial.length] : stemRange(initial);
    return (
      <FileNameInput
        key={row.key}
        label={row.kind === "new" ? (row.creates === "folder" ? "New folder name" : "New file name") : `New name for ${row.path}`}
        initial={initial}
        selection={selection}
        error={error}
        onSubmit={submit}
        onCancel={cancel}
        onEdit={() => setError(null)}
      />
    );
  }

  const menuRow = menu?.rowKey ? rows.find((row) => row.key === menu.rowKey) : undefined;

  return (
    <div onContextMenu={onContextMenu} className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-2 px-4 pb-2 pt-4">
        <h2 className="text-sm font-semibold">Files</h2>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => startNew("", null, "file")}
            aria-label="New file"
            title="New file (right-click the list for more)"
            className={HEADER_BUTTON}
          >
            <FilePlus aria-hidden="true" className="size-4" />
          </button>
          <button type="button" onClick={() => startNew("", null, "folder")} aria-label="New folder" title="New folder" className={HEADER_BUTTON}>
            <FolderPlus aria-hidden="true" className="size-4" />
          </button>
          <ResetProblemButton problem={problem} starter={starter} className={HEADER_BUTTON} />
        </div>
      </div>
      <div className="min-h-24 flex-1 overflow-y-auto px-2 pb-4">
        <FileTree
          label="Files"
          rows={rows}
          selectedId={selectedSolutionId === null ? shownId : null}
          treeRef={tree}
          onOpen={openFile}
          onToggle={toggle}
          onRename={renameRow}
          onMenuKey={onMenuKey}
          renderInput={renderInput}
        />
        {solutionRows.length > 0 ? (
          <div className="mt-2 border-t border-current/20 pt-2">
            <FileTree
              label="Solution files (read-only)"
              rows={solutionRows}
              selectedId={selectedSolutionId}
              treeRef={solutionTree}
              readOnly
              onOpen={openSolution}
              onToggle={(path) => setSolutionCollapsed((current) => toggled(current, path))}
            />
          </div>
        ) : null}
      </div>
      <p role="status" className="sr-only">
        {importsMessage ?? deleted?.message ?? ""}
      </p>
      {menu ? (
        <ContextMenu
          label="File actions"
          x={menu.x}
          y={menu.y}
          items={fileMenuItems(menuRow, {
            newFile: (folder) => startNew(folder, menu.rowKey, "file"),
            newFolder: (folder) => startNew(folder, menu.rowKey, "folder"),
            rename: startRename,
            renameFolder: startFolderRename,
            delete: deleteFile,
            deleteFolder,
          })}
          onClose={closeMenu}
        />
      ) : null}
    </div>
  );
}
