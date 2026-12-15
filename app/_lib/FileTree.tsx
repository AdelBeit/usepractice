"use client";

import { ChevronDown, ChevronRight, File, FileLock } from "lucide-react";
import { useState } from "react";
import type { KeyboardEvent, ReactNode, Ref } from "react";
import type { TreeRow } from "./file-tree";
import { FILE_TREE_KEYS } from "./shortcut-list";

type FileTreeProps = {
  label: string;
  rows: TreeRow[];
  selectedId: string | null;
  treeRef?: Ref<HTMLDivElement>;
  onOpen: (id: string) => void;
  onToggle: (path: string) => void;
  readOnly?: boolean;
  // Left out for a read-only tree.
  onRename?: (row: TreeRow) => void;
  onMenuKey?: (row: TreeRow, element: HTMLElement) => void;
  renderInput?: (row: TreeRow) => ReactNode;
};

const ROW = "flex min-h-7 items-center gap-1.5 rounded pr-2 text-sm";
const indent = (level: number) => ({ paddingLeft: `${0.5 + (level - 1) * 0.875}rem` });

const rowElements = (from: HTMLElement) => Array.from(from.closest('[role="tree"]')?.querySelectorAll<HTMLElement>("[data-row-key][tabindex]") ?? []);

export function FileTree({ label, rows, selectedId, treeRef, onOpen, onToggle, readOnly = false, onRename, onMenuKey, renderInput }: FileTreeProps) {
  const [focusKey, setFocusKey] = useState<string | null>(null);
  const focusable = rows.filter((row) => row.kind !== "new" && !row.renaming);
  const tabKey = focusable.find((row) => row.key === focusKey)?.key ?? focusable.find((row) => row.kind === "file" && row.id === selectedId)?.key ?? focusable[0]?.key;

  function activate(row: TreeRow) {
    if (row.kind === "folder") onToggle(row.path);
    else if (row.kind === "file") onOpen(row.id);
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>, row: TreeRow) {
    if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey) return;
    const elements = rowElements(event.currentTarget);
    const index = elements.indexOf(event.currentTarget);
    const focusAt = (next: number) => elements[next]?.focus();

    if (event.key === FILE_TREE_KEYS.menu || (event.shiftKey && event.key === FILE_TREE_KEYS.menuWithShift)) {
      if (!onMenuKey) return;
      event.preventDefault();
      onMenuKey(row, event.currentTarget);
      return;
    }
    if (event.shiftKey) return;

    const expanded = row.kind === "folder" && row.expanded;
    switch (event.key) {
      case FILE_TREE_KEYS.down:
        focusAt(Math.min(index + 1, elements.length - 1));
        break;
      case FILE_TREE_KEYS.up:
        focusAt(Math.max(index - 1, 0));
        break;
      case FILE_TREE_KEYS.first:
        focusAt(0);
        break;
      case FILE_TREE_KEYS.last:
        focusAt(elements.length - 1);
        break;
      case FILE_TREE_KEYS.expand:
        if (row.kind === "folder" && !expanded) onToggle(row.path);
        else if (expanded) focusAt(index + 1);
        break;
      case FILE_TREE_KEYS.collapse: {
        if (expanded) {
          onToggle(row.path);
          break;
        }
        const parent = elements
          .slice(0, index)
          .reverse()
          .find((element) => Number(element.getAttribute("aria-level")) < row.level);
        parent?.focus();
        break;
      }
      case FILE_TREE_KEYS.open:
      case FILE_TREE_KEYS.openWithSpace:
        activate(row);
        break;
      case FILE_TREE_KEYS.rename:
        if (!onRename) return;
        onRename(row);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  return (
    <div ref={treeRef} role="tree" aria-label={label} className="flex flex-col gap-px">
      {rows.map((row) => {
        if (row.kind === "new" || row.renaming) {
          return (
            <div key={row.key} role="treeitem" aria-level={row.level} aria-selected={false} data-row-key={row.key} className={`${ROW} py-0.5`} style={indent(row.level)}>
              {row.kind === "folder" && row.expanded ? (
                <ChevronDown aria-hidden="true" className="size-4 shrink-0 opacity-70" />
              ) : row.kind === "folder" || (row.kind === "new" && row.creates === "folder") ? (
                <ChevronRight aria-hidden="true" className="size-4 shrink-0 opacity-70" />
              ) : (
                <File aria-hidden="true" className="size-4 shrink-0 opacity-60" />
              )}
              {renderInput?.(row)}
            </div>
          );
        }
        const selected = row.kind === "file" && row.id === selectedId;
        return (
          <div
            key={row.key}
            role="treeitem"
            aria-level={row.level}
            aria-expanded={row.kind === "folder" ? row.expanded : undefined}
            aria-selected={row.kind === "file" ? selected : undefined}
            title={row.kind === "file" ? row.path : undefined}
            data-row-key={row.key}
            tabIndex={row.key === tabKey ? 0 : -1}
            onFocus={() => setFocusKey(row.key)}
            onClick={() => activate(row)}
            onKeyDown={(event) => onKeyDown(event, row)}
            style={indent(row.level)}
            className={`${ROW} cursor-pointer select-none hover:bg-current/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current ${selected ? "bg-current/10 font-semibold" : ""}`}
          >
            {row.kind === "folder" ? (
              row.expanded ? (
                <ChevronDown aria-hidden="true" className="size-4 shrink-0 opacity-70" />
              ) : (
                <ChevronRight aria-hidden="true" className="size-4 shrink-0 opacity-70" />
              )
            ) : readOnly ? (
              <FileLock aria-hidden="true" className="size-4 shrink-0 opacity-60" />
            ) : (
              <File aria-hidden="true" className="size-4 shrink-0 opacity-60" />
            )}
            <span className="truncate">{row.name}</span>
          </div>
        );
      })}
    </div>
  );
}
