import { describe, expect, it } from "vitest";
import { signatureParts } from "./ts-signature";

const kinds = (...parts: [string, string][]) => signatureParts(parts.map(([text, kind]) => ({ text, kind }))).map((part) => part.kind);

describe("signatureParts", () => {
  it("colors an imported function as a function, and an imported type as a type", () => {
    expect(kinds(["function", "keyword"], [" ", "space"], ["useState", "aliasName"])).toEqual(["keyword", "space", "functionName"]);
    expect(kinds(["React", "aliasName"], [".", "punctuation"], ["Dispatch", "aliasName"])).toEqual(["aliasName", "punctuation", "aliasName"]);
  });

  it("colors primitive types as types", () => {
    expect(kinds(["const", "keyword"], [" ", "space"], ["string", "keyword"])).toEqual(["keyword", "space", "typeName"]);
  });
});
