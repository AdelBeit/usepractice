import type { FileEntry } from "./files";

export type NewEntry = "file" | "folder";
export type TreeEdit = { kind: "new"; folder: string; creates: NewEntry } | { kind: "rename"; id: string } | { kind: "rename-folder"; path: string };

export type TreeRow =
  | { kind: "folder"; key: string; path: string; name: string; level: number; expanded: boolean; renaming: boolean }
  | { kind: "file"; key: string; id: string; path: string; name: string; level: number; renaming: boolean }
  | { kind: "new"; key: string; folder: string; creates: NewEntry; level: number };

type Folder = { folders: Map<string, Folder>; files: FileEntry[] };
// `folders` are the stored folders, including empty ones. Folders that hold files come from the file names.
export type TreeSource = { files: FileEntry[]; folders?: string[] };

export const NEW_ROW_KEY = "new-file";
export const folderKey = (path: string) => `folder:${path}`;

const compare = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: "base", numeric: true });

export const basename = (path: string) => path.slice(path.lastIndexOf("/") + 1);

export function folderOf(name: string) {
  const index = name.lastIndexOf("/");
  return index === -1 ? "" : name.slice(0, index);
}

// "a/b/c.ts" sits in "a" and "a/b".
export function ancestorsOf(path: string) {
  const parts = path.split("/").slice(0, -1);
  return parts.map((_, index) => parts.slice(0, index + 1).join("/"));
}

// The part of a name to select on rename: the file name without its folder or extension.
export function stemRange(name: string): [number, number] {
  const start = name.lastIndexOf("/") + 1;
  const dot = name.lastIndexOf(".");
  return [start, dot > start ? dot : name.length];
}

function buildFolders({ files, folders = [] }: TreeSource) {
  const root: Folder = { folders: new Map(), files: [] };
  function folderAt(parts: string[]) {
    let folder = root;
    for (const part of parts) {
      let child = folder.folders.get(part);
      if (!child) {
        child = { folders: new Map(), files: [] };
        folder.folders.set(part, child);
      }
      folder = child;
    }
    return folder;
  }
  for (const path of folders) folderAt(path.split("/"));
  for (const file of files) folderAt(ancestorsOf(file.name).map(basename)).files.push(file);
  return root;
}

// The row to focus once the row `key` is gone: the next one that is still listed, else the nearest one above it.
export function rowAfterRemoval(before: TreeRow[], after: TreeRow[], key: string): string | null {
  const kept = new Set(after.map((row) => row.key));
  const index = before.findIndex((row) => row.key === key);
  const next = before.slice(index + 1).find((row) => kept.has(row.key)) ?? before.slice(0, index).findLast((row) => kept.has(row.key));
  return next?.key ?? null;
}

export function buildRows(source: TreeSource, collapsed: ReadonlySet<string>, edit: TreeEdit | null = null): TreeRow[] {
  const rows: TreeRow[] = [];

  function walk(folder: Folder, path: string, level: number) {
    if (edit?.kind === "new" && edit.folder === path) rows.push({ kind: "new", key: NEW_ROW_KEY, folder: path, creates: edit.creates, level });
    for (const name of [...folder.folders.keys()].sort(compare)) {
      const childPath = path ? `${path}/${name}` : name;
      const expanded = !collapsed.has(childPath);
      const renaming = edit?.kind === "rename-folder" && edit.path === childPath;
      rows.push({ kind: "folder", key: folderKey(childPath), path: childPath, name, level, expanded, renaming });
      if (expanded) walk(folder.folders.get(name) as Folder, childPath, level + 1);
    }
    const sorted = [...folder.files].sort((a, b) => compare(basename(a.name), basename(b.name)));
    for (const file of sorted) {
      rows.push({ kind: "file", key: file.id, id: file.id, path: file.name, name: basename(file.name), level, renaming: edit?.kind === "rename" && edit.id === file.id });
    }
  }

  walk(buildFolders(source), "", 1);
  return rows;
}
