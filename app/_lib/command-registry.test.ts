import { afterEach, describe, expect, it, vi } from "vitest";
import { availableCommands, isCommandAvailable, registerCommand, runCommand } from "./command-registry";

const unregister: (() => void)[] = [];

function register(...args: Parameters<typeof registerCommand>) {
  unregister.push(registerCommand(...args));
}

afterEach(() => {
  unregister.splice(0).forEach((remove) => remove());
});

describe("command availability", () => {
  it("lists only the available commands, in the order they are defined", () => {
    register("toggleHelp", { run: () => {}, isAvailable: () => true });
    register("saveCode", { run: () => {}, isAvailable: () => false });
    register("openPalette", { run: () => {}, isAvailable: () => true });

    expect(availableCommands()).toEqual(["openPalette", "toggleHelp"]);
  });

  it("counts a command as available when any of its handlers is", () => {
    register("nextTab", { run: () => {}, isAvailable: () => false });
    expect(isCommandAvailable("nextTab")).toBe(false);

    register("nextTab", { run: () => {}, isAvailable: () => true });
    expect(isCommandAvailable("nextTab")).toBe(true);
  });

  it("checks availability again each time", () => {
    let available = false;
    register("formatCode", { run: () => {}, isAvailable: () => available });
    expect(availableCommands()).toEqual([]);

    available = true;
    expect(availableCommands()).toEqual(["formatCode"]);
  });

  it("does not run an unavailable handler", () => {
    const run = vi.fn();
    register("toggleWrap", { run, isAvailable: () => false });

    expect(runCommand("toggleWrap")).toBe(false);
    expect(run).not.toHaveBeenCalled();
  });
});
