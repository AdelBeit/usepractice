import { fileKind } from "./files";

export type Formatted = { text: string; cursor: number };

// Prettier is large, so it loads on the first format.
export async function formatCode(code: string, cursor: number, fileName: string): Promise<Formatted> {
  const kind = fileKind(fileName);
  if (kind === "text") return { text: code, cursor };
  const isJson = kind === "json";
  const [prettier, syntax, estree] = await Promise.all([
    import("prettier/standalone"),
    isJson ? import("prettier/plugins/babel") : import("prettier/plugins/typescript"),
    import("prettier/plugins/estree"),
  ]);
  const result = await prettier.formatWithCursor(code, {
    parser: isJson ? "json" : "typescript",
    filepath: fileName,
    plugins: [syntax, estree],
    cursorOffset: cursor,
    tabWidth: 3,
    printWidth: 100,
  });
  return { text: result.formatted, cursor: result.cursorOffset };
}
