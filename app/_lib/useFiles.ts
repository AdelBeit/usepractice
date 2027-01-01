import { useMemo, useSyncExternalStore } from "react";
import { create } from "zustand";
import { folderOf } from "./file-tree";
import {
  addFolderToList,
  addToList,
  fileListKey,
  fileTextKey,
  folderListKey,
  isModified,
  keepFolder,
  newFileId,
  NO_STARTER,
  parseFileList,
  parseFolderList,
  removeFolderFromLists,
  removeFromList,
  renameFolderInLists,
  renameInList,
  serializeFileList,
  starterKey,
  starterSignature,
  starterText,
  toFileMap,
} from "./files";
import type { FileEntry, FileResult, FolderResult, StarterFile, TreeResult } from "./files";
import type { ProjectSnapshot } from "./import-edits";
import { createStorageStore } from "./storage";

const storage = createStorageStore();
const { read, write, remove } = storage;
const useSaves = create(() => ({ count: 0 }));

type Snapshot = { starter: StarterFile[]; listRaw: string | null; files: FileEntry[]; foldersRaw: string | null; folders: string[]; saved: (string | null)[] };

const EMPTY: Snapshot = { starter: NO_STARTER, listRaw: null, files: parseFileList(null), foldersRaw: null, folders: [], saved: [null] };
const snapshots = new Map<string, Snapshot>();
const starters = new Map<string, StarterFile[]>();

// The file list starts from the problem's starter, so what reads it must know the starter. The page registers it before anything below renders.
export function registerStarter(problem: string, starter: StarterFile[]) {
  starters.set(problem, starter);
}

const defaults = new Map<string, Snapshot>();

// What the server and the first client render show, before storage can be read: the starter's files.
function defaultSnapshot(problem: string): Snapshot {
  const starter = starters.get(problem) ?? NO_STARTER;
  const cached = defaults.get(problem);
  if (cached?.starter === starter) return cached;
  const next = { ...EMPTY, starter, files: parseFileList(null, starter) };
  defaults.set(problem, next);
  return next;
}

// Saved files made from an older starter, which a changed starter replaces. Files saved before the starter was recorded are kept.
function isStale(problem: string, starter: StarterFile[]) {
  const stored = read(starterKey(problem));
  return stored !== null && stored !== starterSignature(starter);
}

// Returns the same object until something stored for this problem changes, as the store's subscribers need.
function snapshotOf(problem: string): Snapshot {
  const starter = starters.get(problem) ?? NO_STARTER;
  const stale = isStale(problem, starter);
  const listRaw = stale ? null : read(fileListKey(problem));
  const previous = snapshots.get(problem);
  const sameStarter = previous?.starter === starter;
  const files = sameStarter && previous.listRaw === listRaw ? previous.files : parseFileList(listRaw, starter);
  const foldersRaw = stale ? null : read(folderListKey(problem));
  const folders = previous?.foldersRaw === foldersRaw ? previous.folders : parseFolderList(foldersRaw);
  const saved = files.map((file) => (stale ? null : read(fileTextKey(problem, file.id))));
  if (previous && sameStarter && previous.files === files && previous.folders === folders && saved.every((text, index) => text === previous.saved[index])) return previous;
  const next = { starter, listRaw, files, foldersRaw, folders, saved };
  snapshots.set(problem, next);
  return next;
}

function subscribeNever() {
  return () => {};
}

// Another tab may have saved while this one was away, so on return what is stored wins over this tab's copy.
// Added once for the module, since focus can return while nothing is subscribed.
if (typeof window !== "undefined") {
  window.addEventListener("focus", storage.forget);
  window.addEventListener("storage", storage.refresh);
}

export function touchSaved() {
  useSaves.setState(({ count }) => ({ count: count + 1 }));
}

export const useSavedCount = () => useSaves((state) => state.count);

function clearFiles(problem: string) {
  const starter = starters.get(problem) ?? NO_STARTER;
  for (const file of parseFileList(read(fileListKey(problem)), starter)) remove(fileTextKey(problem, file.id));
  remove(fileListKey(problem));
  remove(folderListKey(problem));
}

// Run before anything saves files, so a changed starter clears the old saves instead of mixing with them.
function syncStarter(problem: string) {
  const signature = starterSignature(starters.get(problem) ?? NO_STARTER);
  const stored = read(starterKey(problem));
  if (stored === signature) return;
  if (stored !== null) clearFiles(problem);
  write(starterKey(problem), signature);
}

export function writeFile(problem: string, id: string, text: string) {
  syncStarter(problem);
  if (!snapshotOf(problem).files.some((file) => file.id === id)) return;
  write(fileTextKey(problem, id), text);
  touchSaved();
}

const textReader = ({ files, saved }: Snapshot, starter: StarterFile[]) => (id: string) =>
  saved[files.findIndex((file) => file.id === id)] ?? starterText(starter, id) ?? "";

// The files and their text as stored right now, without subscribing to changes.
export function readProject(problem: string, starter: StarterFile[]): ProjectSnapshot {
  registerStarter(problem, starter);
  const snapshot = snapshotOf(problem);
  return { files: snapshot.files, textOf: textReader(snapshot, starter) };
}

// Every file as one text, for reading and not for running. Empty when the page has no problem with that name.
export function readSavedCode(problem: string): string {
  const starter = starters.get(problem);
  if (!starter) return "";
  const { files, textOf } = readProject(problem, starter);
  return files.map(({ id, name }) => `// ${name}\n${textOf(id)}`).join("\n\n");
}

function saveList(problem: string, result: FileResult): FileResult {
  if (result.ok) write(fileListKey(problem), serializeFileList(result.files));
  return result;
}

function saveFolders(problem: string, folders: string[]) {
  if (folders === snapshotOf(problem).folders) return;
  write(folderListKey(problem), JSON.stringify(folders));
}

// A deleted file leaves its folder in place, even when it was the last file there.
function keepFolderOf(problem: string, name: string | undefined) {
  if (name === undefined) return;
  const { files, folders } = snapshotOf(problem);
  saveFolders(problem, keepFolder(folders, files, folderOf(name)));
}

function addFolder(problem: string, path: string): FolderResult {
  syncStarter(problem);
  const { files, folders } = snapshotOf(problem);
  const result = addFolderToList(folders, files, path);
  if (result.ok) saveFolders(problem, result.folders);
  return result;
}

function renameFolder(problem: string, from: string, name: string): TreeResult {
  syncStarter(problem);
  const { files, folders } = snapshotOf(problem);
  const result = renameFolderInLists(files, folders, from, name);
  if (result.ok) {
    saveList(problem, result);
    saveFolders(problem, result.folders);
  }
  return result;
}

function removeFolder(problem: string, path: string) {
  syncStarter(problem);
  const { files, folders } = snapshotOf(problem);
  const result = removeFolderFromLists(files, folders, path);
  if (!result.ok) return result;
  const removedIds = files.filter((file) => !result.files.includes(file)).map((file) => file.id);
  saveList(problem, result);
  saveFolders(problem, result.folders);
  for (const id of removedIds) remove(fileTextKey(problem, id));
  return { ...result, removedIds };
}

function addFile(problem: string, name: string): { ok: true; id: string } | { ok: false; error: string } {
  syncStarter(problem);
  const id = newFileId();
  const result = saveList(problem, addToList(snapshotOf(problem).files, name, id));
  return result.ok ? { ok: true, id } : result;
}

const nameOf = (problem: string, id: string) => snapshotOf(problem).files.find((file) => file.id === id)?.name;

// A rename keeps the file in its folder, so unlike a delete it never empties one.
function renameFile(problem: string, id: string, name: string) {
  syncStarter(problem);
  return saveList(problem, renameInList(snapshotOf(problem).files, id, name));
}

function removeFile(problem: string, id: string) {
  syncStarter(problem);
  const before = nameOf(problem, id);
  const result = saveList(problem, removeFromList(snapshotOf(problem).files, id));
  if (!result.ok) return result;
  remove(fileTextKey(problem, id));
  keepFolderOf(problem, before);
  return { ...result, folders: snapshotOf(problem).folders };
}

// Puts the file back to its starter text, which is what it shows once nothing is stored for it.
export function resetFile(problem: string, id: string) {
  remove(fileTextKey(problem, id));
  touchSaved();
}

export function resetFiles(problem: string) {
  clearFiles(problem);
  remove(starterKey(problem));
}

export function useHydrated() {
  return useSyncExternalStore(subscribeNever, () => true, () => false);
}

export function useIsModified(problem: string, starter: StarterFile[]) {
  registerStarter(problem, starter);

  return storage.useValue(() => {
    const { files, folders, saved } = snapshotOf(problem);
    return isModified(files, folders, saved, starter);
  }, false);
}

// True when the file has a starter and its text differs from it.
export function useFileModified(problem: string, id: string, starter: StarterFile[]) {
  registerStarter(problem, starter);
  const original = starterText(starter, id);

  return storage.useValue(() => {
    const { files, saved } = snapshotOf(problem);
    const text = saved[files.findIndex((file) => file.id === id)];
    return original !== undefined && text !== null && text !== undefined && text !== original;
  }, false);
}

// Re-renders only when the file list changes, not when a file's text does.
export function useFileList(problem: string) {
  return storage.useValue(() => snapshotOf(problem).files, defaultSnapshot(problem).files);
}

export function useFolderList(problem: string) {
  return storage.useValue(() => snapshotOf(problem).folders, EMPTY.folders);
}

export function useFileActions(problem: string) {
  return useMemo(
    () => ({
      writeFile: (id: string, text: string) => writeFile(problem, id, text),
      addFile: (name: string) => addFile(problem, name),
      renameFile: (id: string, name: string) => renameFile(problem, id, name),
      removeFile: (id: string) => removeFile(problem, id),
      addFolder: (path: string) => addFolder(problem, path),
      renameFolder: (from: string, name: string) => renameFolder(problem, from, name),
      removeFolder: (path: string) => removeFolder(problem, path),
    }),
    [problem],
  );
}

// With `live` off, the hook does not re-render on changes, so a panel that is not showing is not re-rendered while typing.
export function useFiles(problem: string, starter: StarterFile[], { live = true }: { live?: boolean } = {}) {
  registerStarter(problem, starter);
  const watched = storage.useValue(() => (live ? snapshotOf(problem) : EMPTY), defaultSnapshot(problem));
  const snapshot = live ? watched : storage.peek(() => snapshotOf(problem), defaultSnapshot(problem));
  const actions = useFileActions(problem);
  const view = useMemo(() => {
    const readFile = textReader(snapshot, starter);
    const fileMap = toFileMap(snapshot.files, readFile);
    return { readFile, toFileMap: () => fileMap };
  }, [snapshot, starter]);

  return { files: snapshot.files, ...view, ...actions };
}
