import { describe, expect, it } from "vitest";
import { isSolutionSource, previewPath, SOLUTION_SOURCE } from "./problem-set";

describe("preview source", () => {
  it("builds the solution preview path", () => {
    expect(previewPath("component-practice", "accordion")).toBe("/component-practice/accordion/preview");
    expect(previewPath("component-practice", "accordion", SOLUTION_SOURCE)).toBe("/component-practice/accordion/preview?source=solution");
  });

  it("only accepts the solution value", () => {
    expect(isSolutionSource("?source=solution")).toBe(true);
    expect(isSolutionSource("")).toBe(false);
    expect(isSolutionSource("?source=Solution")).toBe(false);
    expect(isSolutionSource("?source=learner")).toBe(false);
  });
});
