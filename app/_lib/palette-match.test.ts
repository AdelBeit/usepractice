import { describe, expect, it } from "vitest";
import { matchFiles, matchLabel } from "./palette-match";

describe("matchLabel", () => {
  it("matches everything, with nothing highlighted, for an empty query", () => {
    expect(matchLabel("", "Change theme")).toEqual([]);
  });

  it("matches a contiguous substring anywhere in the label", () => {
    expect(matchLabel("theme", "Change theme")).toEqual([{ start: 7, end: 12 }]);
    expect(matchLabel("ange th", "Change theme")).toEqual([{ start: 2, end: 9 }]);
  });

  it("ignores case and accents on both sides", () => {
    expect(matchLabel("THEME", "Change theme")).toEqual([{ start: 7, end: 12 }]);
    expect(matchLabel("chánge", "Change theme")).toEqual([{ start: 0, end: 6 }]);
    expect(matchLabel("solar", "Sólarized")).toEqual([{ start: 0, end: 5 }]);
  });

  it("matches typed characters across word starts", () => {
    expect(matchLabel("chth", "Change theme")).toEqual([
      { start: 0, end: 2 },
      { start: 7, end: 9 },
    ]);
    expect(matchLabel("sfp", "Show the Files panel")).toEqual([
      { start: 0, end: 1 },
      { start: 9, end: 10 },
      { start: 15, end: 16 },
    ]);
  });

  it("lets a separator stand for any separator without highlighting it", () => {
    expect(matchLabel("change-theme", "Change theme")).toEqual([
      { start: 0, end: 6 },
      { start: 7, end: 12 },
    ]);
  });

  it("needs the first character at a word start and the words in order", () => {
    expect(matchLabel("hc", "Change theme")).toBeNull();
    expect(matchLabel("thch", "Change theme")).toBeNull();
    expect(matchLabel("ce", "Change theme")).toBeNull();
    expect(matchLabel("xyz", "Change theme")).toBeNull();
  });

  it("jumps over punctuation to a later word", () => {
    expect(matchLabel("tdr", "Change theme: Dracula")).toEqual([
      { start: 7, end: 8 },
      { start: 14, end: 16 },
    ]);
  });
});

describe("matchFiles", () => {
  const files = ["redux/store.ts", "ItemCard.tsx", "storage.ts", "page.tsx"].map((name) => ({ name }));
  const names = (query: string) => matchFiles(query, files).map(({ file }) => file.name);

  it("finds letters in order across the folder and file name", () => {
    expect(matchFiles("RedSt", files)).toEqual([{ file: files[0], ranges: [{ start: 0, end: 3 }, { start: 6, end: 8 }] }]);
    expect(names("ic")).toEqual(["ItemCard.tsx"]);
    expect(names("tsred")).toEqual([]);
  });

  it("puts files that contain the whole query first", () => {
    expect(names("ge.ts")).toEqual(["storage.ts", "page.tsx"]);
    expect(matchFiles("rets", [{ name: "redux/store.ts" }, { name: "rets.ts" }]).map(({ file }) => file.name)).toEqual(["rets.ts", "redux/store.ts"]);
  });
});
