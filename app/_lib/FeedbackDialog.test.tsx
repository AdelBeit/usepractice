import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useEffect, useImperativeHandle } from "react";
import type { Ref } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { runCommand } from "./command-registry";
import { FeedbackDialog } from "./FeedbackDialog";
import type { HumanCheckHandle, HumanCheckStatus } from "./HumanCheck";

vi.mock("./page-screenshot", () => ({ takeScreenshot: async () => "/9j/AAAA" }));
vi.mock("./HumanCheck", () => ({
  HumanCheck({ ref, onStatus }: { ref: Ref<HumanCheckHandle>; onStatus: (status: HumanCheckStatus) => void }) {
    useImperativeHandle(ref, () => ({ take: async () => "token", renew: () => {} }));
    useEffect(() => onStatus("ready"), [onStatus]);
    return null;
  },
}));

const fetchMock = vi.fn<typeof fetch>();

afterEach(() => {
  cleanup();
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

function send(message: string) {
  vi.stubGlobal("fetch", fetchMock);
  render(<FeedbackDialog set="drills" encodedEmail={btoa("owner@example.com")} />);
  act(() => {
    runCommand("sendFeedback");
  });
  fireEvent.change(screen.getByLabelText("Message"), { target: { value: message } });
  fireEvent.click(screen.getByRole("button", { name: "Send feedback" }));
}

it("tries again once by itself", async () => {
  fetchMock.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(new Response(null, { status: 204 }));
  send("The timer never stops");
  expect(await screen.findByText("Your feedback was sent. Thank you!")).toBeInTheDocument();
  expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toMatchObject({ message: "The timer never stops", screenshot: "/9j/AAAA", turnstileToken: "token" });
});

it("keeps the message when both tries fail", async () => {
  fetchMock.mockImplementation(async () => new Response(null, { status: 502 }));
  send("The timer never stops");
  expect(await screen.findByRole("button", { name: "Try again" })).toBeEnabled();
  expect(screen.getByLabelText("Message")).toHaveValue("The timer never stops");
  expect(screen.getByRole("link", { name: "owner@example.com" })).toHaveAttribute("href", "mailto:owner@example.com?subject=usePractice%20feedback");
  expect(fetchMock).toHaveBeenCalledTimes(2);
});
