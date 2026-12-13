import { describe, expect, it } from "vitest";
import { signatureParts } from "./ts-signature";

const kinds = (...parts: [string, string][]) => signatureParts(parts.map(([text, kind]) => ({ text, kind }))).map((part) => part.kind);

describe("signatureParts", () => {
  it("colors an imported function as a function, and an imported type as a type", () => {
    expect(kinds(["function", "keyword"], [" ", "space"], ["useState", "aliasName"])).toEqual(["keyword", "space", "functionName"]);
    expect(kinds(["React", "aliasName"], [".", "punctuation"], ["Dispatch", "aliasName"])).toEqual(["aliasName", "punctuation", "aliasName"]);
  });

  it("keeps that color where the same function is named again", () => {
    expect(kinds(["function", "keyword"], [" ", "space"], ["useState", "aliasName"], ["import", "keyword"], [" ", "space"], ["useState", "aliasName"]).at(-1)).toBe("functionName");
  });

  it("leaves an imported variable in the text color, wherever it is named", () => {
    for (const keyword of ["const", "let", "var"]) {
      expect(kinds([keyword, "keyword"], [" ", "space"], ["Suspense", "aliasName"], ["import", "keyword"], [" ", "space"], ["Suspense", "aliasName"])).toEqual(["keyword", "space", "localName", "keyword", "space", "localName"]);
    }
  });

  it("colors true, false, null and this as constants", () => {
    expect(kinds(["true", "keyword"], ["false", "keyword"], ["null", "keyword"], ["this", "keyword"], ["undefined", "keyword"])).toEqual(["constant", "constant", "constant", "constant", "typeName"]);
  });

  it("colors primitive types as types", () => {
    expect(kinds(["const", "keyword"], [" ", "space"], ["string", "keyword"])).toEqual(["keyword", "space", "typeName"]);
  });
});
