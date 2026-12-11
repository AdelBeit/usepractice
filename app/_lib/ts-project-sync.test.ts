// @vitest-environment node
import { createSystem, createVirtualTypeScriptEnvironment } from "@typescript/vfs";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { applyTextEdits } from "./import-edits";
import { createProjectSync } from "./ts-project-sync";
import type { FileEdits } from "./ts-project-sync";

const options: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  strict: true,
  noLib: true,
  allowJs: true,
  resolveJsonModule: true,
  moduleDetection: ts.ModuleDetectionKind.Force,
};

const ROOT = "/component-practice/demo";
const ENTRY = `${ROOT}/user-code.tsx`;

function setup() {
  const env = createVirtualTypeScriptEnvironment(createSystem(new Map()), [], ts, options);
  const { setFiles, renameEdits } = createProjectSync(env);
  const codes = (path: string) => env.languageService.getSemanticDiagnostics(path).map((diagnostic) => diagnostic.code);
  return { env, setFiles, renameEdits, codes };
}

function editedFiles(files: Record<string, string>, changes: FileEdits[]) {
  return Object.fromEntries(changes.map(({ fileName, edits }) => [fileName, applyTextEdits(files[fileName], edits)]));
}

describe("createProjectSync", () => {
  it("resolves relative imports with extension and index probing", () => {
    const { setFiles, codes } = setup();
    setFiles({
      root: ROOT,
      files: {
        "user-code.tsx": 'import { a } from "./list";\nimport { b } from "./components/todo-item";\nimport { c } from "./utils";\nimport data from "./data.json";\nexport const all = [a, b, c, data.n];',
        "list.ts": "export const a = 1;",
        "components/todo-item.tsx": "export const b = 2;",
        "utils/index.ts": "export const c = 3;",
        "data.json": '{ "n": 4 }',
      },
    });
    expect(codes(ENTRY)).toEqual([]);
  });

  it("reports an unresolved relative import", () => {
    const { setFiles, codes } = setup();
    setFiles({ root: ROOT, files: { "user-code.tsx": 'import { a } from "./nope";\nexport const x = a;' } });
    expect(codes(ENTRY)).toContain(2307);
  });

  it("carries types across files and follows edits to the other file", () => {
    const { setFiles, codes } = setup();
    const entry = 'import { count } from "./helpers";\nexport const text: string = count;';
    setFiles({ root: ROOT, files: { "user-code.tsx": entry, "helpers.ts": "export const count = 1;" } });
    expect(codes(ENTRY)).toContain(2322);

    setFiles({ root: ROOT, files: { "user-code.tsx": entry, "helpers.ts": 'export const count = "one";' } });
    expect(codes(ENTRY)).toEqual([]);
  });

  it("follows a file that is renamed or removed", () => {
    const { setFiles, codes, env } = setup();
    const entry = 'import { a } from "./list";\nexport const x = a;';
    setFiles({ root: ROOT, files: { "user-code.tsx": entry, "list.ts": "export const a = 1;" } });
    expect(codes(ENTRY)).toEqual([]);

    setFiles({ root: ROOT, files: { "user-code.tsx": entry, "items.ts": "export const a = 1;" } });
    expect(codes(ENTRY)).toContain(2307);
    expect(env.sys.fileExists(`${ROOT}/list.ts`)).toBe(false);
  });

  it("drops the files of the previous problem when the root changes", () => {
    const { setFiles, env } = setup();
    setFiles({ root: ROOT, files: { "user-code.tsx": "export {};", "list.ts": "export const a = 1;" } });
    setFiles({ root: "/component-practice/other", files: { "user-code.tsx": "export {};" } });
    expect(env.sys.fileExists(ENTRY)).toBe(false);
    expect(env.sys.fileExists(`${ROOT}/list.ts`)).toBe(false);
    expect(env.sys.fileExists("/component-practice/other/user-code.tsx")).toBe(true);
  });

  it("keeps an empty file resolvable", () => {
    const { setFiles, codes } = setup();
    setFiles({ root: ROOT, files: { "user-code.tsx": 'import "./empty";', "empty.ts": "" } });
    expect(codes(ENTRY)).toEqual([]);
  });
});

describe("renameEdits", () => {
  it("updates imports of a renamed file", () => {
    const { renameEdits } = setup();
    const files = { "user-code.tsx": 'import { a } from "./helpers";\nexport const x = a;', "helpers.ts": "export const a = 1;" };
    const changes = renameEdits({ project: { root: ROOT, files }, from: "helpers.ts", to: "lib/utils.ts" });
    expect(editedFiles(files, changes)).toEqual({ "user-code.tsx": 'import { a } from "./lib/utils";\nexport const x = a;' });
  });

  it("updates imports into, inside and out of a renamed folder", () => {
    const { renameEdits } = setup();
    const files = {
      "user-code.tsx": 'import { A } from "./components/a";\nimport { B } from "./components/b";\nexport const x = [A, B];',
      "helpers.ts": "export const h = 1;",
      "components/a.tsx": 'import { B } from "./b";\nimport { h } from "../helpers";\nexport const A = [B, h];',
      "components/b.tsx": "export const B = 2;",
    };
    const changes = renameEdits({ project: { root: ROOT, files }, from: "components", to: "ui/parts" });
    expect(editedFiles(files, changes)).toEqual({
      "user-code.tsx": 'import { A } from "./ui/parts/a";\nimport { B } from "./ui/parts/b";\nexport const x = [A, B];',
      "components/a.tsx": 'import { B } from "./b";\nimport { h } from "../../helpers";\nexport const A = [B, h];',
    });
  });

  it("puts back the files the worker held before", () => {
    const { setFiles, renameEdits, env } = setup();
    setFiles({ root: ROOT, files: { "user-code.tsx": 'import "./utils";', "utils.ts": "export {};" } });
    renameEdits({ project: { root: ROOT, files: { "user-code.tsx": 'import "./helpers";', "helpers.ts": "export {};" } }, from: "helpers.ts", to: "utils.ts" });
    expect(env.sys.fileExists(`${ROOT}/helpers.ts`)).toBe(false);
    expect(env.sys.readFile(ENTRY)).toBe('import "./utils";');
  });
});
