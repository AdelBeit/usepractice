import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { DoneCheckbox, DoneProvider } from "./ProblemList";

const provider = (initialDone: Record<string, boolean> = {}) => (
  <DoneProvider cookie="test-done" initialDone={initialDone}>
    <DoneCheckbox slug="accordion" />
  </DoneProvider>
);

afterEach(() => {
  cleanup();
  document.cookie = "test-done=; max-age=0; path=/";
});

describe("DoneProvider", () => {
  it("saves to the cookie, and every provider of that cookie follows", async () => {
    render(provider());
    render(provider());
    const [first, second] = screen.getAllByRole("checkbox");

    await userEvent.click(first);
    expect(second).toBeChecked();
    expect(document.cookie).toContain("test-done=accordion");

    await userEvent.click(second);
    expect(first).not.toBeChecked();
  });

  it("renders what the server was given there, and the cookie in the browser", () => {
    document.cookie = "test-done=accordion; path=/";
    expect(renderToString(provider())).not.toContain('checked=""');

    render(provider());
    expect(screen.getByRole("checkbox")).toBeChecked();
  });
});
