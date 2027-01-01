import { act, cleanup, render, screen } from "@testing-library/react";
import { useEffect, useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { FEEDBACK_CHECK_TIMEOUT_MS } from "./constants";
import { HumanCheck } from "./HumanCheck";
import type { HumanCheckStatus } from "./HumanCheck";

vi.mock("next/script", () => ({
  default: function Script({ onReady }: { onReady: () => void }) {
    useEffect(() => {
      if (window.turnstile) onReady();
    }, [onReady]);
    return null;
  },
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  delete window.turnstile;
});

function Form() {
  const [status, setStatus] = useState<HumanCheckStatus>("checking");
  return (
    <>
      <output>{status}</output>
      <HumanCheck ref={null} status={status} onStatus={setStatus} />
    </>
  );
}

function open() {
  vi.useFakeTimers();
  render(<Form />);
}

const wait = () => act(() => vi.advanceTimersByTime(FEEDBACK_CHECK_TIMEOUT_MS));

it("gives up when nothing happens", () => {
  open();
  wait();
  expect(screen.getByRole("status").textContent).toBe("unavailable");
});

it("does not give up while waiting for a click", () => {
  const render = vi.fn<NonNullable<Window["turnstile"]>["render"]>(() => "widget");
  window.turnstile = { render, reset: vi.fn(), remove: vi.fn() };
  open();
  act(() => render.mock.calls[0][1]["before-interactive-callback"]());
  wait();
  expect(screen.getByRole("status").textContent).toBe("needs-click");
});
