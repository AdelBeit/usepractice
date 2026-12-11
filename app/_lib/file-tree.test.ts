import { describe, expect, it } from "vitest";
import { ancestorsOf, buildRows, folderOf, NEW_ROW_KEY, rowAfterRemoval, stemRange } from "./file-tree";
import { fileKind, keepFolder, validateFileName } from "./files";

const files = [
  { id: "entry", name: "user-code.tsx" },
  { id: "b", name: "components/item.tsx" },
  { id: "c", name: "helpers.ts" },
  { id: "d", name: "components/forms/input.tsx" },
];

describe("buildRows", () => {
  it("lists folders before files, nested by path", () => {
    expect(buildRows({ files }, new Set()).map((row) => `${row.level}:${row.kind === "folder" ? `${row.name}/` : row.kind === "file" ? row.name : "new"}`)).toEqual([
      "1:components/",
      "2:forms/",
      "3:input.tsx",
      "2:item.tsx",
      "1:helpers.ts",
      "1:user-code.tsx",
    ]);
  });

  it("hides the contents of a collapsed folder", () => {
    const rows = buildRows({ files }, new Set(["components"]));
    expect(rows.map((row) => row.key)).toEqual(["folder:components", "c", "entry"]);
    expect(rows[0]).toMatchObject({ kind: "folder", expanded: false });
  });

  it("puts the new file or folder input at the top of its folder", () => {
    const rows = buildRows({ files }, new Set(), { kind: "new", folder: "components", creates: "file" });
    expect(rows[1]).toEqual({ kind: "new", key: NEW_ROW_KEY, folder: "components", creates: "file", level: 2 });
    const folderRows = buildRows({ files }, new Set(), { kind: "new", folder: "", creates: "folder" });
    expect(folderRows[0]).toEqual({ kind: "new", key: NEW_ROW_KEY, folder: "", creates: "folder", level: 1 });
  });

  it("shows stored folders, including empty and nested ones", () => {
    const rows = buildRows({ files, folders: ["components", "empty/inner"] }, new Set());
    expect(rows.filter((row) => row.kind === "folder").map((row) => `${row.level}:${row.path}`)).toEqual(["1:components", "2:components/forms", "1:empty", "2:empty/inner"]);
  });

  it("marks the file being renamed", () => {
    const rows = buildRows({ files }, new Set(), { kind: "rename", id: "c" });
    expect(rows.filter((row) => row.kind === "file" && row.renaming).map((row) => row.key)).toEqual(["c"]);
  });

  it("marks the folder being renamed", () => {
    const rows = buildRows({ files }, new Set(), { kind: "rename-folder", path: "components/forms" });
    expect(rows.filter((row) => row.kind === "folder" && row.renaming).map((row) => row.key)).toEqual(["folder:components/forms"]);
  });
});

describe("rowAfterRemoval", () => {
  const before = buildRows({ files }, new Set());
  const focusAfter = (id: string) => {
    const rest = files.filter((file) => file.id !== id);
    const folders = keepFolder([], rest, folderOf(files.find((file) => file.id === id)?.name ?? ""));
    return rowAfterRemoval(before, buildRows({ files: rest, folders }, new Set()), id);
  };

  it("moves to the next row that is still listed", () => {
    expect(focusAfter("c")).toBe("entry");
  });

  it("stays in a folder that empties out, on the row after the removed file", () => {
    expect(focusAfter("d")).toBe("b");
  });

  it("moves up when nothing follows", () => {
    const withLast = [...files, { id: "z", name: "zz.ts" }];
    expect(rowAfterRemoval(buildRows({ files: withLast }, new Set()), buildRows({ files }, new Set()), "z")).toBe("entry");
  });
});

describe("path helpers", () => {
  it("finds the folder and its ancestors", () => {
    expect(folderOf("a/b/c.ts")).toBe("a/b");
    expect(folderOf("c.ts")).toBe("");
    expect(ancestorsOf("a/b/c.ts")).toEqual(["a", "a/b"]);
  });

  it("selects the file name without folder or extension", () => {
    expect(stemRange("components/item.tsx")).toEqual([11, 15]);
    expect(stemRange("README")).toEqual([0, 6]);
  });
});

describe("validateFileName", () => {
  it("allows folders and any lowercase extension", () => {
    expect(validateFileName("components/item.tsx", [])).toBeNull();
    expect(validateFileName("notes.md", [])).toBeNull();
  });

  it("rejects empty folder parts, dot folders and missing extensions", () => {
    for (const name of ["/a.ts", "a//b.ts", "../a.ts", "./a.ts", "a/", "item", "a.TS"]) {
      expect(validateFileName(name, [])).not.toBeNull();
    }
  });

  it("rejects a name that differs only in case", () => {
    expect(validateFileName("Helpers.ts", files)).toBe("A file with that name already exists.");
  });
});

describe("fileKind", () => {
  it("only treats script extensions as code", () => {
    expect(fileKind("a.tsx")).toBe("script");
    expect(fileKind("a.json")).toBe("json");
    expect(fileKind("a.md")).toBe("text");
  });
});
