import { describe, expect, it } from "vitest";
import { neighborOf } from "./open-tabs";

describe("neighborOf", () => {
  const order = ["entry", "helpers", "result"];

  it("prefers the tab on the left", () => {
    expect(neighborOf(order, "helpers")).toBe("entry");
    expect(neighborOf(order, "result")).toBe("helpers");
  });

  it("falls back to the tab on the right", () => {
    expect(neighborOf(order, "entry")).toBe("helpers");
  });

  it("returns null when it was the only tab", () => {
    expect(neighborOf(["result"], "result")).toBeNull();
  });
});
