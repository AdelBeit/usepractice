import type { VirtualTypeScriptEnvironment } from "@typescript/vfs";
import type { createWorker } from "@valtown/codemirror-ts/worker";
import type { FileMap } from "./runner-types";
import type { UnnecessaryRange } from "./ts-unnecessary";

export type ProjectFiles = { root: string; files: FileMap };
export type TextEdit = { start: number; length: number; newText: string };
export type FileEdits = { fileName: string; edits: TextEdit[] };
// `from` and `to` are file or folder paths relative to the project root.
export type RenameRequest = { project: ProjectFiles; from: string; to: string };
export type ProjectWorker = ReturnType<typeof createWorker> & {
  setFiles: (project: ProjectFiles) => void;
  getRenameEdits: (request: RenameRequest) => FileEdits[];
  getUnnecessary: (path: string) => UnnecessaryRange[];
};

const pathsOf = ({ root, files }: ProjectFiles) => new Map(Object.entries(files).map(([name, text]) => [`${root}/${name}`, text]));

export function createProjectSync(env: VirtualTypeScriptEnvironment) {
  let tracked = new Set<string>();

  function write(next: Map<string, string>) {
    for (const [path, text] of next) {
      // The language service treats an empty file as missing, so an empty file is stored as a space.
      const body = text || " ";
      if (env.sys.readFile(path) !== body) env.createFile(path, body);
    }
    for (const path of tracked) {
      if (!next.has(path)) env.deleteFile(path);
    }
    tracked = new Set(next.keys());
  }

  // Edits are computed against `project` as it was before the rename. The worker's own files are put back afterwards,
  // so a sync of the renamed project that arrived first is not undone.
  function renameEdits({ project, from, to }: RenameRequest): FileEdits[] {
    const current = new Map([...tracked].map((path) => [path, env.sys.readFile(path) ?? ""]));
    write(pathsOf(project));
    try {
      const prefix = `${project.root}/`;
      return env.languageService
        .getEditsForFileRename(prefix + from, prefix + to, {}, {})
        .filter((change) => change.fileName.startsWith(prefix))
        .map((change) => ({
          fileName: change.fileName.slice(prefix.length),
          edits: change.textChanges.map(({ span, newText }) => ({ start: span.start, length: span.length, newText })),
        }));
    } finally {
      write(current);
    }
  }

  return { setFiles: (project: ProjectFiles) => write(pathsOf(project)), renameEdits };
}
