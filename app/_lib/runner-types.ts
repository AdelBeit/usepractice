export const ENTRY_FILE = "user-code.tsx";

export type FileMap = Record<string, string>;

// Built files besides the entry, by name. `lazy` ones are behind an `import()`, so they are downloaded when it runs.
export type SplitFiles = { shared: FileMap; lazy: FileMap };

export type BuildResult = { ok: true; text: string; split?: SplitFiles } | { ok: false; errors: string[] };
