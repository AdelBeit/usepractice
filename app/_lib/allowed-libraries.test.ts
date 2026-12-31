// @vitest-environment node
import ts from "typescript";
import { expect, it } from "vitest";
import { GET } from "../api/ts-types/packages/route";
import { EXTERNAL } from "./runner-vfs";
import { RUNTIME_MODULES } from "./runtime-modules";

const options: ts.CompilerOptions = { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler };

it("gives every allowed library its code and its types", async () => {
  const names = [...EXTERNAL];
  expect(names.filter((name) => !RUNTIME_MODULES[name])).toEqual([]);

  const files = new Map<string, string>(Object.entries(await (await GET()).json()));
  const host: ts.ModuleResolutionHost = { fileExists: (name) => files.has(name), readFile: (name) => files.get(name) };
  const missing: string[] = [];
  const seen = new Set<string>();

  // Follows the libraries' own imports too: the editor turns a missing one into `any` without an error.
  function follow(name: string, from: string) {
    const found = ts.resolveModuleName(name, from, options, host).resolvedModule?.resolvedFileName;
    if (!found) missing.push(`${name} from ${from}`);
    if (!found || seen.has(found)) return;
    seen.add(found);
    for (const imported of ts.preProcessFile(files.get(found) ?? "").importedFiles) follow(imported.fileName, found);
  }
  for (const name of names) follow(name, "/a.ts");

  expect(missing).toEqual([]);
});
