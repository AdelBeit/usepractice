import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { registerCommand, runCommand } from "./command-registry";
import { CommandPalette } from "./CommandPalette";
import { usePaletteFiles } from "./palette-files";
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
    expect(push).toHaveBeenCalledWith("/component-practice");
  });
});

describe("File search", () => {
  function Problem({ open }: { open: (id: string) => void }) {
    usePaletteFiles([{ id: "entry", name: "page.tsx" }, { id: "s", name: "redux/store.ts" }], open, true);
    return null;
  }

  function typeInPalette(text: string) {
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: text } });
    return input;
  }

  it("opens the file picked from the open problem", async () => {
    const open = vi.fn();
    render(<Problem open={open} />);
    openCommands();
    fireEvent.click(screen.getByRole("option", { name: "Search files" }));
    const input = screen.getByRole("combobox");
    expect(input).toHaveValue("/");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["redux/store.ts", "page.tsx"]);
    typeInPalette("/redst");
    fireEvent.keyDown(input, { key: "Enter" });
    await vi.waitFor(() => expect(open).toHaveBeenCalledWith("s"));
  });

  it("does nothing when no problem is open", () => {
    openCommands();
    expect(screen.queryByRole("option", { name: "Search files" })).not.toBeInTheDocument();
    const input = typeInPalette("/");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.queryAllByRole("option")).toEqual([]);
    expect(screen.queryByText(/found/)).not.toBeInTheDocument();
    expect(input).toBeInTheDocument();
  });
});
