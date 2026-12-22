import fs from "node:fs";
import path from "node:path";
import { ENTRY_ID, entryStarter, validateFileName } from "./files";
import type { FileEntry, StarterFile } from "./files";
import { ENTRY_FILE } from "./runner-types";

function listFiles(folder: string, prefix = ""): string[] {
  return fs
    .readdirSync(folder, { withFileTypes: true })
    .flatMap((item) => (item.isDirectory() ? listFiles(path.join(folder, item.name), `${prefix}${item.name}/`) : [`${prefix}${item.name}`]))
    .sort();
}

// A problem has either a starter.txt, which is its entry file, or a starter folder holding every starter file.
export function readStarter(problemDir: string, entry = ENTRY_FILE): StarterFile[] {
  const folder = path.join(problemDir, "starter");
  if (!fs.existsSync(folder)) return entryStarter(fs.readFileSync(path.join(problemDir, "starter.txt"), "utf8"), entry);

  const names = listFiles(folder);
  if (!names.includes(entry)) throw new Error(`${folder} needs a ${entry} file`);

  const taken: FileEntry[] = [];
  const files = names.map((name): StarterFile => {
    const error = validateFileName(name, taken);
    if (error) throw new Error(`${folder}/${name}: ${error}`);
    taken.push({ id: name, name });
    return { id: name === entry ? ENTRY_ID : name, name, text: fs.readFileSync(path.join(folder, name), "utf8") };
  });
  return [...files.filter((file) => file.id === ENTRY_ID), ...files.filter((file) => file.id !== ENTRY_ID)];
}
