import { describe, expect, it } from "vitest";
import { applyTextEdits, changedRange, planImportUpdates } from "./import-edits";

const snapshot = (texts: Record<string, string>, names: Record<string, string>) => ({
  files: Object.entries(names).map(([id, name]) => ({ id, name })),
  textOf: (id: string) => texts[id] ?? "",
});

describe("applyTextEdits", () => {
  it("applies edits in any order against the original positions", () => {
    const text = 'import "./a";\nimport "./b";';
    const edits = [
      { start: 8, length: 3, newText: "./x/a" },
      { start: 22, length: 3, newText: "./x/b" },
    ];
    expect(applyTextEdits(text, edits)).toBe('import "./x/a";\nimport "./x/b";');
    expect(applyTextEdits(text, [...edits].reverse())).toBe('import "./x/a";\nimport "./x/b";');
  });
});

describe("changedRange", () => {
  it("covers only the part that differs", () => {
    expect(changedRange('import "./helpers";\nrest', 'import "./utils";\nrest')).toEqual({ from: 10, to: 16, insert: "util" });
  });

  it("handles inserts, deletes and equal text", () => {
    expect(changedRange("aa", "aXa")).toEqual({ from: 1, to: 1, insert: "X" });
    expect(changedRange("aXa", "aa")).toEqual({ from: 1, to: 2, insert: "" });
    expect(changedRange("same", "same")).toEqual({ from: 4, to: 4, insert: "" });
  });
});

describe("planImportUpdates", () => {
  const names = { entry: "user-code.tsx", h: "helpers.ts", c: "card.tsx" };
  const before = snapshot({ entry: 'import "./helpers";', h: "export {};", c: 'import "./helpers";' }, names);
  const edit = (fileName: string) => ({ fileName, edits: [{ start: 8, length: 9, newText: "./utils" }] });

  it("maps old file names to ids and applies the edits", () => {
    const now = snapshot({ entry: 'import "./helpers";', h: "export {};", c: 'import "./helpers";' }, { ...names, h: "utils.ts" });
    expect(planImportUpdates(before, now, [edit("user-code.tsx"), edit("card.tsx")])).toEqual([
      { id: "entry", text: 'import "./utils";' },
      { id: "c", text: 'import "./utils";' },
    ]);
  });

  it("skips files that changed, went away or are not in the project", () => {
    const now = snapshot({ entry: 'import "./helpers"; // typed since', h: "export {};" }, { entry: "user-code.tsx", h: "utils.ts" });
    expect(planImportUpdates(before, now, [edit("user-code.tsx"), edit("card.tsx"), edit("solution.tsx")])).toEqual([]);
  });
});
