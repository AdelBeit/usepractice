import type { FileEntry } from "./files";
import type { FileEdits, TextEdit } from "./ts-project-sync";

export type ProjectSnapshot = { files: FileEntry[]; textOf: (id: string) => string };

export function applyTextEdits(text: string, edits: TextEdit[]): string {
  return [...edits]
    .sort((a, b) => b.start - a.start)
    .reduce((result, { start, length, newText }) => result.slice(0, start) + newText + result.slice(start + length), text);
}

// The smallest single change that turns `before` into `after`, so the cursor and folds outside it stay where they were.
export function changedRange(before: string, after: string) {
  const shorter = Math.min(before.length, after.length);
  let start = 0;
  while (start < shorter && before[start] === after[start]) start++;
  let end = 0;
  while (end < shorter - start && before[before.length - 1 - end] === after[after.length - 1 - end]) end++;
  return { from: start, to: before.length - end, insert: after.slice(start, after.length - end) };
}

// Edits name files as they were before the rename. A file changed since then is skipped, because the edit positions no longer fit it.
export function planImportUpdates(before: ProjectSnapshot, now: ProjectSnapshot, changes: FileEdits[]): { id: string; text: string }[] {
  const updates: { id: string; text: string }[] = [];
  for (const { fileName, edits } of changes) {
    const id = before.files.find((file) => file.name === fileName)?.id;
    if (id === undefined || !now.files.some((file) => file.id === id)) continue;
    const text = before.textOf(id);
    if (now.textOf(id) !== text) continue;
    const next = applyTextEdits(text, edits);
    if (next !== text) updates.push({ id, text: next });
  }
  return updates;
}
