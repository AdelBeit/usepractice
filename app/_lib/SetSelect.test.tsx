import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Activity } from "react";
import { afterEach, beforeAll, expect, it } from "vitest";
import { SetSelect } from "./SetSelect";

beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

afterEach(cleanup);

it("closes on an outside click after its page was hidden and shown again", async () => {
  const page = (mode: "visible" | "hidden") => (
    <>
      <Activity mode={mode}>
        <SetSelect value="drills" />
      </Activity>
      <p>outside</p>
    </>
  );
  const { rerender } = render(page("visible"));
  rerender(page("hidden"));
  // The library disconnects the menu in a microtask, so a page is never hidden and shown in the same one.
  await Promise.resolve();
  rerender(page("visible"));

  fireEvent.pointerDown(screen.getByRole("button"), { button: 0 });
  fireEvent.click(screen.getByRole("button"));
  expect(screen.getByRole("menu")).toBeVisible();

  fireEvent.pointerDown(screen.getByText("outside"));
  fireEvent.pointerUp(screen.getByText("outside"));
  expect(screen.queryByRole("menu")).toBeNull();
});
