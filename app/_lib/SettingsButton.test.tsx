import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { CommandListener, registerCommand } from "./command-registry";
import { SettingsButton } from "./IconRail";

afterEach(cleanup);

it("opens Settings and runs Change theme with its menu key", () => {
  const run = vi.fn();
  const unregister = registerCommand("changeTheme", { run, isAvailable: () => true });
  try {
    render(<SettingsButton />);
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));
    expect(screen.getByRole("menuitem", { name: /Change theme/ })).toHaveAttribute("aria-keyshortcuts", "T");
    fireEvent.keyDown(screen.getByRole("menu", { name: "Settings" }), { key: "t" });
    expect(run).toHaveBeenCalledOnce();
  } finally {
    unregister();
  }
});

it("keeps Ctrl and Alt shortcuts from reaching the page while a menu is open", () => {
  const wrap = vi.fn();
  const unregister = registerCommand("toggleWrap", { run: wrap, isAvailable: () => true });
  try {
    render(
      <>
        <CommandListener />
        <SettingsButton />
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));
    fireEvent.keyDown(screen.getByRole("menu", { name: "Settings" }), { key: "z", code: "KeyZ", altKey: true });
    expect(wrap).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole("menu", { name: "Settings" }), { key: "Escape" });
    fireEvent.keyDown(document.body, { key: "z", code: "KeyZ", altKey: true });
    expect(wrap).toHaveBeenCalledOnce();
  } finally {
    unregister();
  }
});
