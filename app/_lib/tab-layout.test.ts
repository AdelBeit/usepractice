import { renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { useTabState } from "./open-tabs";
import { DEFAULT_LAYOUT, parseLayout, readLayout, resetLayout, updateLayout } from "./tab-layout";

describe("parseLayout", () => {
  it("falls back to the defaults when nothing valid is saved", () => {
    expect(parseLayout(null)).toBe(DEFAULT_LAYOUT);
    expect(parseLayout("not json")).toBe(DEFAULT_LAYOUT);
    expect(parseLayout("[1]")).toEqual(DEFAULT_LAYOUT);
  });

  it("keeps the valid fields of a saved layout", () => {
    const saved = { closedIds: ["entry", 3], resultOpen: "yes", activeId: "helpers", view: "result" };
    expect(parseLayout(JSON.stringify(saved))).toEqual({ closedIds: ["entry"], resultOpen: true, activeId: "helpers", view: "result" });
  });

  it("does not select a closed Result tab", () => {
    expect(parseLayout(JSON.stringify({ resultOpen: false, view: "result" })).view).toBe("editor");
  });
});

describe("a problem's layout", () => {
  it("is saved as one JSON value per problem, and removed on reset", () => {
    updateLayout("saved", { resultOpen: false });
    expect(localStorage.getItem("saved:tabs")).toBe('{"closedIds":[],"resultOpen":false,"activeId":"entry","view":"editor"}');

    resetLayout("saved");
    expect(localStorage.getItem("saved:tabs")).toBeNull();
    expect(readLayout("saved")).toBe(DEFAULT_LAYOUT);
  });

  it("holds when localStorage is blocked", () => {
    for (const method of ["getItem", "setItem"] as const) {
      vi.spyOn(Storage.prototype, method).mockImplementation(() => {
        throw new Error("blocked");
      });
    }
    updateLayout("blocked", { closedIds: ["entry"] });
    expect(readLayout("blocked").closedIds).toEqual(["entry"]);
    vi.restoreAllMocks();
  });

  it("is the default on the server and the saved one in the browser", () => {
    localStorage.setItem("hydrated:tabs", JSON.stringify({ closedIds: ["entry"] }));
    const useShownId = () => useTabState("hydrated").shownId;

    expect(renderToString(createElement(() => useShownId()))).toBe("entry");
    expect(renderHook(useShownId).result.current).toBeNull();
  });
});
