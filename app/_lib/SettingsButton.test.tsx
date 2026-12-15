import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { registerCommand } from "./command-registry";
import { SettingsButton } from "./IconRail";

afterEach(cleanup);

it("opens Settings and runs Change theme even though it has no shortcut", () => {
  const run = vi.fn();
  const unregister = registerCommand("changeTheme", { run, isAvailable: () => true });
  try {
    render(<SettingsButton />);
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));
    fireEvent.click(screen.getByRole("menuitem", { name: /Change theme/ }));
    expect(run).toHaveBeenCalledOnce();
  } finally {
    unregister();
  }
});
