import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { SAVED_CHECK_DURATION_MS } from "./constants";
import { TabBar } from "./TabBar";
import type { TabItem } from "./TabButton";
import { touchSaved } from "./useFiles";

const tab = (key: string, selected: boolean): TabItem => ({ key, label: key, panelId: `${key}-panel`, selected, onSelect: () => {}, onClose: () => {} });

const checkIn = (name: string) => screen.getByRole("button", { name: `Close ${name}` }).querySelector(".lucide-check");

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {};
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("TabBar saved check", () => {
  it("shows the check on the selected tab's close button after a save, then fades it", () => {
    vi.useFakeTimers();
    render(<TabBar idPrefix="test" tabs={[tab("code", true), tab("result", false)]} actions={null} />);
    expect(checkIn("code")).toHaveClass("opacity-0");

    act(() => touchSaved());
    expect(checkIn("code")).toHaveClass("opacity-100");
    expect(checkIn("result")).toHaveClass("opacity-0");
    expect(screen.getByRole("status")).toHaveTextContent("Saved in this browser");

    act(() => {
      vi.advanceTimersByTime(SAVED_CHECK_DURATION_MS);
    });
    expect(checkIn("code")).toHaveClass("opacity-0");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });
});
