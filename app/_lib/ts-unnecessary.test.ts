// @vitest-environment node
import { createSystem, createVirtualTypeScriptEnvironment } from "@typescript/vfs";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { unnecessaryRanges } from "./ts-unnecessary";

const PATH = "/demo/user-code.ts";

function foundIn(code: string) {
  const env = createVirtualTypeScriptEnvironment(createSystem(new Map()), [], ts, { noLib: true });
  env.createFile(PATH, code);
  return unnecessaryRanges(env, PATH).map(({ from, to }) => code.slice(from, to));
}

describe("unnecessaryRanges", () => {
  it("finds code after a return", () => {
    expect(foundIn("export function f() {\n  return 1;\n  return 2;\n}")).toEqual(["return 2;"]);
  });

  it("finds unused variables and imports", () => {
    expect(foundIn('import { a } from "./a";\nexport function f() {\n  const b = 1;\n}')).toEqual(['import { a } from "./a";', "b"]);
  });

  it("finds nothing in code that is all used", () => {
    expect(foundIn("const a = 1;\nexport const b = a;")).toEqual([]);
  });
});
