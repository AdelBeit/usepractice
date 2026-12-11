export const ENTRY_FILE = "user-code.tsx";

export type FileMap = Record<string, string>;

export type BuildResult = { ok: true; text: string } | { ok: false; errors: string[] };
