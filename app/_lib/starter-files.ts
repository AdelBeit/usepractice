import fs from "node:fs";
import path from "node:path";
import { ENTRY_ID, entryStarter, validateFileName } from "./files";
import type { FileEntry, SolutionText, StarterFile } from "./files";
import { ENTRY_FILE } from "./runner-types";

function listFiles(folder: string, prefix = ""): string[] {
  return fs
    .readdirSync(folder, { withFileTypes: true })
    .flatMap((item) => (item.isDirectory() ? listFiles(path.join(folder, item.name), `${prefix}${item.name}/`) : [`${prefix}${item.name}`]))
    .sort();
}

const SHARED_FILE_LINK = /^export \* from "(\.\.\/[^"]*-shared\/[^"]+)";\n$/;
const VERSION_IN_IMPORT = /(from "\.\/[\w-]+)\.v\d+"/g;

// A file holding only `export * from ".../<project>-shared/<file>"` stands for that shared file, so the learner gets the real code.
// Shared files import each other by version, such as "./types.v2", and the learner's copy is just "./types".
function readProblemFile(file: string): string {
  const text = fs.readFileSync(file, "utf8");
  const link = SHARED_FILE_LINK.exec(text);
  if (!link) return text;
  const shared = path.resolve(path.dirname(file), link[1]) + path.extname(file);
  return fs.readFileSync(shared, "utf8").replace(VERSION_IN_IMPORT, '$1"');
}

// Every file in the folder, the entry file first.
function readFolder(folder: string, entry: string): SolutionText[] {
  const names = listFiles(folder);
  if (!names.includes(entry)) throw new Error(`${folder} needs a ${entry} file`);

  const taken: FileEntry[] = [];
  const files = names.map((name) => {
    const error = validateFileName(name, taken);
    if (error) throw new Error(`${folder}/${name}: ${error}`);
    taken.push({ id: name, name });
    return { name, text: readProblemFile(path.join(folder, name)) };
  });
  return [...files.filter((file) => file.name === entry), ...files.filter((file) => file.name !== entry)];
}

// A problem has either a starter.txt, which is its entry file, or a starter folder holding every starter file.
export function readStarter(problemDir: string, entry = ENTRY_FILE): StarterFile[] {
  const folder = path.join(problemDir, "starter");
  if (!fs.existsSync(folder)) return entryStarter(fs.readFileSync(path.join(problemDir, "starter.txt"), "utf8"), entry);
  return readFolder(folder, entry).map(({ name, text }) => ({ id: name === entry ? ENTRY_ID : name, name, text }));
}

// A solution always compiles, so it is either a solution.tsx, which is its entry file, or a solution folder. A problem may have neither.
export function readSolution(problemDir: string, entry = ENTRY_FILE): SolutionText[] | undefined {
  const folder = path.join(problemDir, "solution");
  if (fs.existsSync(folder)) return readFolder(folder, entry);
  const file = path.join(problemDir, "solution.tsx");
  return fs.existsSync(file) ? [{ name: entry, text: fs.readFileSync(file, "utf8") }] : undefined;
}
