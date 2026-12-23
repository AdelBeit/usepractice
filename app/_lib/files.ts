import { MAX_PATH_LENGTH } from "./constants";
import { ancestorsOf, folderOf } from "./file-tree";
import { ENTRY_FILE } from "./runner-types";
import type { FileMap } from "./runner-types";

export type FileEntry = { id: string; name: string };
export type FileResult = { ok: true; files: FileEntry[] } | { ok: false; error: string };
export type FolderResult = { ok: true; folders: string[] } | { ok: false; error: string };
export type TreeResult = { ok: true; files: FileEntry[]; folders: string[] } | { ok: false; error: string };

export const ENTRY_ID = "entry";

export type StarterFile = { id: string; name: string; text: string };
export type SolutionText = { name: string; text: string };

export const solutionFileMap = (solution: SolutionText[]): FileMap => Object.fromEntries(solution.map(({ name, text }) => [name, text]));

export const NO_STARTER: StarterFile[] = [];
export const entryStarter = (text: string, name = ENTRY_FILE): StarterFile[] => [{ id: ENTRY_ID, name, text }];
export const starterText = (starter: StarterFile[], id: string) => starter.find((file) => file.id === id)?.text;

const signatures = new WeakMap<StarterFile[], string>();

// Tells when a problem's starter changed since the learner's files were saved.
export function starterSignature(starter: StarterFile[]): string {
  const cached = signatures.get(starter);
  if (cached !== undefined) return cached;
  const source = JSON.stringify(starter.map(({ id, name, text }) => [id, name, text]));
  let hash = 2166136261;
  for (let index = 0; index < source.length; index += 1) hash = Math.imul(hash ^ source.charCodeAt(index), 16777619);
  const signature = (hash >>> 0).toString(36);
  signatures.set(starter, signature);
  return signature;
}
// A problem names its own entry file, and user-code.tsx is the default.
export const entryName = (starter: StarterFile[]) => starter.find((file) => file.id === ENTRY_ID)?.name ?? ENTRY_FILE;

// Folders are written into the name with "/". Any lowercase extension is allowed: the runner loads unknown ones as text.
const NAME_PATTERN = /^(?:[\w-]+\/)*[\w-]+(?:\.[\w-]+)*\.[a-z\d]+$/;
const FOLDER_PATTERN = /^[\w-]+(?:\/[\w-]+)*$/;
const SCRIPT_EXTENSION = /\.(?:tsx?|jsx?)$/;

export const fileListKey = (problem: string) => `${problem}:files`;
// Folders the learner made or emptied. Folders that hold files come from the file names, so they are not stored.
export const folderListKey = (problem: string) => `${problem}:folders`;
// The starter the saved files were made from.
export const starterKey = (problem: string) => `${problem}:starter`;

export const fileTextKey = (problem: string, id: string) => (id === ENTRY_ID ? `${problem}:code` : `${problem}:file:${id}`);

export function fileKind(name: string): "script" | "json" | "text" {
  if (SCRIPT_EXTENSION.test(name)) return "script";
  return name.toLowerCase().endsWith(".json") ? "json" : "text";
}

export function newFileId() {
  return crypto.randomUUID();
}

export function validateFileName(name: string, files: FileEntry[], ignoreId?: string): string | null {
  if (name.length > MAX_PATH_LENGTH || !NAME_PATTERN.test(name)) {
    return "Use letters, numbers, dashes and dots, with / between folders, and end with an extension such as .tsx or .ts.";
  }
  const taken = files.some((file) => file.id !== ignoreId && file.name.toLowerCase() === name.toLowerCase());
  return taken ? "A file with that name already exists." : null;
}

// Every folder in the tree: the stored ones, their parents, and the folders the files sit in.
export function allFolders(files: FileEntry[], folders: string[]): string[] {
  const paths = new Set<string>();
  for (const path of [...folders, ...files.map((file) => file.name)]) {
    for (const folder of ancestorsOf(path)) paths.add(folder);
  }
  for (const folder of folders) paths.add(folder);
  return [...paths];
}

const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const FOLDER_NAME_HINT = "Use letters, numbers and dashes, with / between folders.";
const isFolderPath = (path: string) => path.length <= MAX_PATH_LENGTH && FOLDER_PATTERN.test(path);

export function validateFolderName(path: string, files: FileEntry[], folders: string[]): string | null {
  if (!isFolderPath(path)) return FOLDER_NAME_HINT;
  return allFolders(files, folders).some((folder) => sameName(folder, path)) ? "A folder with that name already exists." : null;
}

// The entry file, then the problem's other starter files.
export function starterEntries(starter: StarterFile[]): FileEntry[] {
  const files = [{ id: ENTRY_ID, name: entryName(starter) }];
  for (const { id, name } of starter) {
    if (id !== ENTRY_ID && validateFileName(name, files) === null) files.push({ id, name });
  }
  return files;
}

// Once a list is stored it replaces the starter's, so a starter file the learner deleted stays deleted.
export function parseFileList(raw: string | null, starter: StarterFile[] = NO_STARTER): FileEntry[] {
  let stored: unknown = null;
  try {
    if (raw !== null) stored = JSON.parse(raw);
  } catch {}
  if (!Array.isArray(stored)) return starterEntries(starter);

  const files = [{ id: ENTRY_ID, name: entryName(starter) }];
  for (const item of stored) {
    if (typeof item !== "object" || item === null) continue;
    const { id, name } = item as Partial<FileEntry>;
    if (typeof id !== "string" || typeof name !== "string" || id === "" || files.some((file) => file.id === id)) continue;
    if (validateFileName(name, files) === null) files.push({ id, name });
  }
  return files;
}

export function serializeFileList(files: FileEntry[]): string {
  return JSON.stringify(files);
}

export function parseFolderList(raw: string | null): string[] {
  let stored: unknown = [];
  try {
    if (raw !== null) stored = JSON.parse(raw);
  } catch {}

  const folders: string[] = [];
  if (!Array.isArray(stored)) return folders;
  for (const path of stored) {
    if (typeof path === "string" && isFolderPath(path) && !folders.some((folder) => sameName(folder, path))) folders.push(path);
  }
  return folders;
}

export function addFolderToList(folders: string[], files: FileEntry[], path: string): FolderResult {
  const error = validateFolderName(path, files, folders);
  return error ? { ok: false, error } : { ok: true, folders: [...folders, path] };
}

// Stores `path` when it would otherwise leave the tree, after `files` lost the last file in it.
export function keepFolder(folders: string[], files: FileEntry[], path: string): string[] {
  return path === "" || allFolders(files, folders).includes(path) ? folders : [...folders, path];
}

export const isInside = (path: string, folder: string) => path.startsWith(`${folder}/`);

const RENAME_SLASH_ERROR = "A name cannot contain /. Rename changes only the name, so the item stays in its folder.";

// Renaming changes only the last part of a path, so files and folders never move to another folder.
export function renamedPath(path: string, name: string) {
  const folder = folderOf(path);
  return folder ? `${folder}/${name}` : name;
}

// Renames the folder `from` to `name` in the same parent. Everything inside it follows, and files keep their ids.
export function renameFolderInLists(files: FileEntry[], folders: string[], from: string, name: string): TreeResult {
  const existing = allFolders(files, folders);
  if (!existing.includes(from)) return { ok: false, error: "That folder does not exist." };
  if (name.includes("/")) return { ok: false, error: RENAME_SLASH_ERROR };
  if (!FOLDER_PATTERN.test(name)) return { ok: false, error: "Use letters, numbers and dashes." };
  const to = renamedPath(from, name);
  if (existing.some((path) => path !== from && !isInside(path, from) && sameName(path, to))) {
    return { ok: false, error: "A folder with that name already exists." };
  }

  const move = (path: string) => (path === from || isInside(path, from) ? to + path.slice(from.length) : path);
  const movedFiles = files.map((file) => ({ id: file.id, name: move(file.name) }));
  const movedFolders = folders.map(move);
  if ([...movedFiles.map((file) => file.name), ...movedFolders].some((path) => path.length > MAX_PATH_LENGTH)) {
    return { ok: false, error: `Paths inside the folder would be longer than ${MAX_PATH_LENGTH} characters. Use a shorter name.` };
  }
  return { ok: true, files: movedFiles, folders: movedFolders };
}

// Removes the folder `path` with every file and folder inside it. The entry file sits at the root, so it is never inside one.
export function removeFolderFromLists(files: FileEntry[], folders: string[], path: string): TreeResult {
  if (!allFolders(files, folders).includes(path)) return { ok: false, error: "That folder does not exist." };
  const keptFiles = files.filter((file) => file.id === ENTRY_ID || !isInside(file.name, path));
  const keptFolders = folders.filter((folder) => folder !== path && !isInside(folder, path));
  return { ok: true, files: keptFiles, folders: keepFolder(keptFolders, keptFiles, folderOf(path)) };
}

export function addToList(files: FileEntry[], name: string, id: string): FileResult {
  const error = validateFileName(name, files);
  return error ? { ok: false, error } : { ok: true, files: [...files, { id, name }] };
}

// Renames the file `id` to `name` in the same folder.
export function renameInList(files: FileEntry[], id: string, name: string): FileResult {
  if (id === ENTRY_ID) return { ok: false, error: "The entry file cannot be renamed." };
  const current = files.find((file) => file.id === id);
  if (!current) return { ok: false, error: "That file does not exist." };
  if (name.includes("/")) return { ok: false, error: RENAME_SLASH_ERROR };
  if (!NAME_PATTERN.test(name)) return { ok: false, error: "Use letters, numbers, dashes and dots, and end with an extension such as .tsx or .ts." };
  const path = renamedPath(current.name, name);
  if (path.length > MAX_PATH_LENGTH) return { ok: false, error: `The path would be longer than ${MAX_PATH_LENGTH} characters. Use a shorter name.` };
  const error = validateFileName(path, files, id);
  return error ? { ok: false, error } : { ok: true, files: files.map((file) => (file.id === id ? { id, name: path } : file)) };
}

export function removeFromList(files: FileEntry[], id: string): FileResult {
  if (id === ENTRY_ID) return { ok: false, error: "The entry file cannot be removed." };
  if (!files.some((file) => file.id === id)) return { ok: false, error: "That file does not exist." };
  return { ok: true, files: files.filter((file) => file.id !== id) };
}

// `saved` is each file's stored text, in the order of `files`, and null for a file never edited.
export function isModified(files: FileEntry[], folders: string[], saved: (string | null)[], starter: StarterFile[]): boolean {
  if (folders.length > 0) return true;
  const base = starterEntries(starter);
  const keyOf = (file: FileEntry) => `${file.id}\n${file.name}`;
  const expected = new Set(base.map(keyOf));
  if (files.length !== base.length || files.some((file) => !expected.has(keyOf(file)))) return true;
  return files.some((file, index) => saved[index] !== null && saved[index] !== (starterText(starter, file.id) ?? ""));
}

export function toFileMap(files: FileEntry[], textOf: (id: string) => string): FileMap {
  return Object.fromEntries(files.map((file) => [file.name, textOf(file.id)]));
}
