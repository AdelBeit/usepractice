import type { VirtualTypeScriptEnvironment } from "@typescript/vfs";
import ts from "typescript";

export type UnnecessaryRange = { from: number; to: number; message: string };

// Unreachable code and unused names. TypeScript reports them as suggestions, which the error check leaves out.
export function unnecessaryRanges(env: VirtualTypeScriptEnvironment, path: string): UnnecessaryRange[] {
  if (!env.getSourceFile(path)) return [];
  return env.languageService
    .getSuggestionDiagnostics(path)
    .filter((diagnostic) => diagnostic.reportsUnnecessary)
    .map(({ start, length, messageText }) => ({ from: start, to: start + length, message: ts.flattenDiagnosticMessageText(messageText, "\n") }));
}
