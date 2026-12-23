import { render, screen } from "@testing-library/react";
import { memo } from "react";
import { describe, expect, it, vi } from "vitest";
import DefaultExportHarness from "./DefaultExportHarness";

describe("DefaultExportHarness", () => {
  it("renders a default export wrapped in memo", () => {
    const Wrapped = memo(function Wrapped() {
      return <p>wrapped</p>;
    });
    render(<DefaultExportHarness userModule={{ default: Wrapped }} />);

    expect(screen.getByText("wrapped")).toBeTruthy();
  });

  it("throws when the default export is not a component", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => render(<DefaultExportHarness userModule={{ default: "nope" }} />)).toThrow("must export a component");
  });
});
