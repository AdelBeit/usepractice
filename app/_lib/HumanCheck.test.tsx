import { act, cleanup, render } from "@testing-library/react";
import { createRef, useEffect } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { FEEDBACK_CHECK_TIMEOUT_MS } from "./constants";
import { HumanCheck } from "./HumanCheck";
import type { HumanCheckHandle } from "./HumanCheck";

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

function open() {
  vi.useFakeTimers();
  const onStatus = vi.fn();
  render(<HumanCheck ref={createRef<HumanCheckHandle>()} onStatus={onStatus} />);
  return onStatus;
}

const wait = () => act(() => vi.advanceTimersByTime(FEEDBACK_CHECK_TIMEOUT_MS));

it("gives up when nothing happens", () => {
  const onStatus = open();
  wait();
  expect(onStatus).toHaveBeenLastCalledWith("unavailable");
});

it("does not give up while waiting for a click", () => {
  const render = vi.fn<NonNullable<Window["turnstile"]>["render"]>(() => "widget");
  window.turnstile = { render, reset: vi.fn(), remove: vi.fn() };
  const onStatus = open();
  act(() => render.mock.calls[0][1]["before-interactive-callback"]());
  wait();
  expect(onStatus).not.toHaveBeenCalledWith("unavailable");
});
