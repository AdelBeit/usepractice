import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { releaseAlt } from "./alt-held";
import { CommandListener } from "./command-registry";
import { ShortcutHint } from "./ShortcutHint";

const hint = () => screen.queryByText("Q");
const holdAlt = () => fireEvent.keyDown(document.body, { key: "Alt", altKey: true });
const letGo = () => fireEvent.keyUp(document.body, { key: "Alt" });

function Page({ badge = true }: { badge?: boolean }) {
  return (
    <>
      <CommandListener />
      {badge ? <ShortcutHint command="toggleProblem" /> : null}
    </>
  );
}

afterEach(() => {
  cleanup();
  releaseAlt();
});

describe("ShortcutHint", () => {
  it("shows the shortcut only while Alt is held", () => {
    render(<Page />);
    expect(hint()).not.toBeInTheDocument();

    holdAlt();
    expect(hint()).toBeInTheDocument();

    letGo();
    expect(hint()).not.toBeInTheDocument();
  });

  it("hides when the window loses focus", () => {
    render(<Page />);
    holdAlt();
    fireEvent.blur(window);
    expect(hint()).not.toBeInTheDocument();
  });

  it("hears the release while no badge is on screen", () => {
    const { rerender } = render(<Page />);
    holdAlt();
    rerender(<Page badge={false} />);
    letGo();

    rerender(<Page />);
    expect(hint()).not.toBeInTheDocument();
  });

  it("stays hidden for AltGr", () => {
    render(<Page />);
    fireEvent.keyDown(document.body, { key: "AltGraph", altKey: true, ctrlKey: true });
    expect(hint()).not.toBeInTheDocument();
  });
});
