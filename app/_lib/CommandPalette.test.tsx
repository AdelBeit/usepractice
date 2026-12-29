import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { registerCommand, runCommand } from "./command-registry";
import { CommandPalette } from "./CommandPalette";
import { readThemeId } from "./useTheme";

const push = vi.fn();
Element.prototype.scrollIntoView = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

afterEach(() => {
  cleanup();
  push.mockClear();
});

function openCommands() {
  render(<CommandPalette set="drills" problems={[]} />);
  act(() => {
    runCommand("openPalette");
  });
}

describe("Change theme commands", () => {
  it("switches to the chosen theme", () => {
    const unregister = registerCommand("changeTheme", { run: () => {}, isAvailable: () => true });
    openCommands();
    fireEvent.click(screen.getByRole("option", { name: "Change theme: Dracula" }));
    expect(readThemeId()).toBe("dracula");
    unregister();
  });
});

describe("Change set commands", () => {
  it("lists one for each set except the current one", () => {
    openCommands();
    expect(screen.getByRole("option", { name: "Change set: Component practice" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Change set: Drills" })).not.toBeInTheDocument();
  });

  it("opens the list page of the chosen set", () => {
    openCommands();
    fireEvent.click(screen.getByRole("option", { name: "Change set: Component practice" }));
    expect(push).toHaveBeenCalledWith("/component-practice?set=component-practice");
  });
});
