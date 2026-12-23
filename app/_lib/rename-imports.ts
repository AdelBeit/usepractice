import { toFileMap } from "./files";
import type { StarterFile } from "./files";
import { planImportUpdates } from "./import-edits";
import type { ProjectSnapshot } from "./import-edits";
import { fileRenameEdits } from "./ts-editor";
import { readProject, writeFile } from "./useFiles";

// Rewrites the relative imports that pointed at `from`, a file or folder that is now `to`. Resolves to the number of files changed.
export async function updateImportsAfterRename(problem: string, starter: StarterFile[], before: ProjectSnapshot, from: string, to: string): Promise<number> {
  const changes = await fileRenameEdits(problem, toFileMap(before.files, before.textOf), from, to);
  if (!changes) return 0;
  const updates = planImportUpdates(before, readProject(problem, starter), changes);
  for (const { id, text } of updates) writeFile(problem, id, text);
  return updates.length;
}
