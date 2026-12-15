import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommandListener, registerCommand } from "./command-registry";
import { ShortcutBlocker } from "./ShortcutBlocker";

const unregister: (() => void)[] = [];

afterEach(() => {
  cleanup();
  unregister.splice(0).forEach((remove) => remove());
});

describe("ShortcutBlocker", () => {
  it("turns shortcuts off while mounted, except the allowed one", () => {
    const wrap = vi.fn();
    const palette = vi.fn();
    unregister.push(registerCommand("toggleWrap", { run: wrap, isAvailable: () => true }));
    unregister.push(registerCommand("openPalette", { run: palette, isAvailable: () => true }));
    const alt = () => fireEvent.keyDown(document.body, { key: "z", code: "KeyZ", altKey: true });

    const { rerender } = render(
      <>
        <CommandListener />
        <ShortcutBlocker allow="openPalette" />
      </>,
    );
    alt();
    fireEvent.keyDown(document.body, { key: "P", code: "KeyP", ctrlKey: true, shiftKey: true });
    expect(wrap).not.toHaveBeenCalled();
    expect(palette).toHaveBeenCalledTimes(1);

    rerender(<CommandListener />);
    alt();
    expect(wrap).toHaveBeenCalledTimes(1);
  });
});
