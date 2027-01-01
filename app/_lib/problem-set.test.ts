import { describe, expect, it } from "vitest";
import { isSolutionSource, matchProblems, previewPath, SOLUTION_SOURCE } from "./problem-set";

describe("preview source", () => {
  it("builds the solution preview path", () => {
    expect(previewPath("components", "accordion")).toBe("/components/accordion/preview");
    expect(previewPath("components", "accordion", SOLUTION_SOURCE)).toBe("/components/accordion/preview?source=solution");
  });

  it("only accepts the solution value", () => {
    expect(isSolutionSource("?source=solution")).toBe(true);
    expect(isSolutionSource("")).toBe(false);
    expect(isSolutionSource("?source=Solution")).toBe(false);
    expect(isSolutionSource("?source=learner")).toBe(false);
  });
});

describe("matchProblems", () => {
  const items = [
    { slug: "counter", name: "SimpleCounter", number: 2, tags: "useState" },
    { slug: "form", name: "SignUpForm", number: 52, tags: "forms, validation" },
  ];

  it("matches the number, name or topics in any case", () => {
    expect(matchProblems(items, "52")).toEqual([items[1]]);
    expect(matchProblems(items, "COUNTER")).toEqual([items[0]]);
    expect(matchProblems(items, "validation")).toEqual([items[1]]);
  });

  it("lists everything for an empty search", () => {
    expect(matchProblems(items, "  ")).toEqual(items);
  });
});
