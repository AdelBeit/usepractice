import { describe, expect, it } from "vitest";
import { addFolderToList, allFolders, isModified, keepFolder, parseFileList, parseFolderList, removeFolderFromLists, renameFolderInLists, renameInList, serializeFileList, toFileMap, validateFolderName } from "./files";

const STARTER = [
  { id: "entry", name: "user-code.tsx", text: "export {};" },
  { id: "Box.tsx", name: "Box.tsx", text: "box" },
];

const files = [
  { id: "entry", name: "user-code.tsx" },
  { id: "b", name: "components/forms/input.tsx" },
];

describe("parseFileList", () => {
  it("loads a list saved before folders existed unchanged", () => {
    const saved = [{ id: "entry", name: "user-code.tsx" }, { id: "x", name: "components/item.tsx" }];
    expect(parseFileList(serializeFileList(saved))).toEqual(saved);
  });

  it("keeps a deleted starter file deleted once a list is stored", () => {
    const stored = serializeFileList([{ id: "entry", name: "user-code.tsx" }]);
    expect(parseFileList(stored, STARTER).map((file) => file.name)).toEqual(["user-code.tsx"]);
  });
});

describe("a problem's own entry file", () => {
  it("names the entry file in the list and still counts the shipped starter as unmodified", () => {
    const starter = [
      { id: "entry", name: "page.tsx", text: "export default 1;" },
      { id: "Box.tsx", name: "Box.tsx", text: "box" },
    ];
    const list = parseFileList(null, starter);
    expect(list.map((file) => file.name)).toEqual(["page.tsx", "Box.tsx"]);
    expect(isModified(list, [], [null, null], starter)).toBe(false);
  });
});

describe("isModified", () => {
  const list = parseFileList(null, STARTER);

  it("is false for the starter as shipped, and true once a file differs from its own starter", () => {
    expect(isModified(list, [], [null, null], STARTER)).toBe(false);
    expect(isModified(list, [], ["export {};", "box"], STARTER)).toBe(false);
    expect(isModified(list, [], [null, "changed"], STARTER)).toBe(true);
  });

  it("is true when a starter file was deleted, renamed or added to", () => {
    expect(isModified(list.slice(0, 1), [], [null], STARTER)).toBe(true);
    expect(isModified([list[0], { id: "Box.tsx", name: "Card.tsx" }], [], [null, null], STARTER)).toBe(true);
    expect(isModified([...list, { id: "n", name: "new.ts" }], [], [null, null, null], STARTER)).toBe(true);
  });
});

describe("parseFolderList", () => {
  it("is empty when nothing is stored", () => {
    expect(parseFolderList(null)).toEqual([]);
    expect(parseFolderList("not json")).toEqual([]);
  });

  it("drops invalid paths and repeats", () => {
    expect(parseFolderList(JSON.stringify(["a", "a/b", 3, "", "a.b", "/a", "A", "c"]))).toEqual(["a", "a/b", "c"]);
  });
});

describe("validateFolderName", () => {
  it("allows nested paths", () => {
    expect(validateFolderName("hooks/state", files, [])).toBeNull();
  });

  it("rejects dots, empty parts and slashes at the ends", () => {
    for (const path of ["", "a.b", "a//b", "/a", "a/", "../a"]) expect(validateFolderName(path, files, [])).not.toBeNull();
  });

  it("rejects stored folders and folders that hold files, in any case", () => {
    expect(validateFolderName("Components", files, [])).toBe("A folder with that name already exists.");
    expect(validateFolderName("components/forms", files, [])).not.toBeNull();
    expect(validateFolderName("empty", files, ["Empty"])).not.toBeNull();
  });
});

describe("folder lists", () => {
  it("adds a folder or explains why not", () => {
    expect(addFolderToList([], files, "hooks")).toEqual({ ok: true, folders: ["hooks"] });
    expect(addFolderToList(["hooks"], files, "hooks")).toMatchObject({ ok: false });
  });

  it("lists stored folders, their parents and the folders files sit in", () => {
    expect(allFolders(files, ["a/b"]).sort()).toEqual(["a", "a/b", "components", "components/forms"]);
  });

  it("keeps a folder only once no file holds it", () => {
    expect(keepFolder([], files, "components/forms")).toEqual([]);
    expect(keepFolder([], files.slice(0, 1), "components/forms")).toEqual(["components/forms"]);
    expect(keepFolder([], files, "")).toEqual([]);
  });

  it("leaves folders out of the runner's file map", () => {
    expect(Object.keys(toFileMap(files, () => ""))).toEqual(["user-code.tsx", "components/forms/input.tsx"]);
  });
});

describe("renameFolderInLists", () => {
  const tree = [...files, { id: "c", name: "components/item.tsx" }, { id: "d", name: "lib/util.ts" }];

  it("renames the folder and everything inside it, keeping file ids", () => {
    const result = renameFolderInLists(tree, ["components/empty"], "components", "parts");
    expect(result).toEqual({
      ok: true,
      files: [
        { id: "entry", name: "user-code.tsx" },
        { id: "b", name: "parts/forms/input.tsx" },
        { id: "c", name: "parts/item.tsx" },
        { id: "d", name: "lib/util.ts" },
      ],
      folders: ["parts/empty"],
    });
  });

  it("keeps a nested folder in its parent", () => {
    expect(renameFolderInLists(tree, [], "components/forms", "fields")).toMatchObject({
      ok: true,
      files: expect.arrayContaining([{ id: "b", name: "components/fields/input.tsx" }]),
    });
  });

  it("allows a change of case only", () => {
    expect(renameFolderInLists(tree, [], "lib", "Lib")).toMatchObject({ ok: true });
  });

  it("rejects a /, existing folders and bad names", () => {
    expect(renameFolderInLists(tree, [], "components", "src/ui")).toMatchObject({ ok: false, error: expect.stringContaining("cannot contain /") });
    expect(renameFolderInLists(tree, [], "components/forms", "forms/inner")).toMatchObject({ ok: false, error: expect.stringContaining("cannot contain /") });
    expect(renameFolderInLists(tree, [], "lib", "Components")).toEqual({ ok: false, error: "A folder with that name already exists." });
    expect(renameFolderInLists(tree, [], "lib", "a.b")).toMatchObject({ ok: false });
    expect(renameFolderInLists(tree, [], "missing", "x")).toMatchObject({ ok: false });
    expect(renameFolderInLists(tree, [], "lib", "x".repeat(60))).toMatchObject({ ok: false });
  });
});

describe("renameInList", () => {
  it("keeps the file in its folder and keeps its id", () => {
    expect(renameInList(files, "b", "field.tsx")).toEqual({
      ok: true,
      files: [
        { id: "entry", name: "user-code.tsx" },
        { id: "b", name: "components/forms/field.tsx" },
      ],
    });
  });

  it("rejects a / and a name taken in the same folder", () => {
    expect(renameInList(files, "b", "ui/field.tsx")).toMatchObject({ ok: false, error: expect.stringContaining("cannot contain /") });
    const siblings = [...files, { id: "c", name: "components/forms/label.tsx" }];
    expect(renameInList(siblings, "b", "Label.tsx")).toEqual({ ok: false, error: "A file with that name already exists." });
    expect(renameInList(files, "b", "user-code.tsx")).toMatchObject({ ok: true });
  });
});

describe("removeFolderFromLists", () => {
  const tree = [...files, { id: "c", name: "components/item.tsx" }, { id: "d", name: "lib/util.ts" }];

  it("removes every file and folder inside and keeps the rest", () => {
    expect(removeFolderFromLists(tree, ["components/forms/empty", "hooks"], "components")).toEqual({
      ok: true,
      files: [
        { id: "entry", name: "user-code.tsx" },
        { id: "d", name: "lib/util.ts" },
      ],
      folders: ["hooks"],
    });
  });

  it("keeps the parent of a nested folder, and removes an empty folder", () => {
    expect(removeFolderFromLists(files, [], "components/forms")).toMatchObject({ ok: true, files: files.slice(0, 1), folders: ["components"] });
    expect(removeFolderFromLists(files, ["empty"], "empty")).toEqual({ ok: true, files, folders: [] });
  });

  it("rejects a folder that does not exist", () => {
    expect(removeFolderFromLists(files, [], "missing")).toMatchObject({ ok: false });
  });
});
