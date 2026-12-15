import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ShortcutHint } from "./ShortcutHint";

const hint = () => screen.queryByText("Q");

afterEach(cleanup);

describe("ShortcutHint", () => {
  it("shows the shortcut only while Alt is held", () => {
    render(<ShortcutHint command="toggleProblem" />);
    expect(hint()).not.toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Alt", altKey: true });
    expect(hint()).toBeInTheDocument();

    fireEvent.keyUp(window, { key: "Alt" });
    expect(hint()).not.toBeInTheDocument();
  });

  it("hides when the window loses focus", () => {
    render(<ShortcutHint command="toggleProblem" />);
    fireEvent.keyDown(window, { key: "Alt", altKey: true });
    fireEvent.blur(window);
    expect(hint()).not.toBeInTheDocument();
  });

  it("stays hidden for AltGr", () => {
    render(<ShortcutHint command="toggleProblem" />);
    fireEvent.keyDown(window, { key: "AltGraph", altKey: true, ctrlKey: true });
    expect(hint()).not.toBeInTheDocument();
  });
});
