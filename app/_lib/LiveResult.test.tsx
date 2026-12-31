import { act, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { evaluateModule } from "./evaluate-module";
import FakeServerHarness from "./FakeServerHarness";
import { LiveResult } from "./LiveResult";

const server = vi.hoisted(() => ({ start: () => {}, release: vi.fn() }));
vi.mock("./fake-server", () => ({
  acquireFakeServer: () => ({ ready: new Promise<void>((resolve) => (server.start = resolve)), release: server.release }),
}));
vi.mock("./runner-client", () => ({ buildFiles: async () => ({ ok: true, text: "" }), runnerReady: () => true }));
vi.mock("./evaluate-module", () => ({ evaluateModule: vi.fn() }));

it("runs the code only once the fake server is ready, and keeps the server on when the code crashes", async () => {
  vi.mocked(evaluateModule).mockReturnValue({
    default: () => {
      throw new Error("learner crash");
    },
  });
  const { unmount } = render(<LiveResult runKey="p" files={{ "page.tsx": "" }} entry="page.tsx" active Harness={FakeServerHarness} />);
  await act(async () => {});
  expect(evaluateModule).not.toHaveBeenCalled();

  await act(async () => server.start());
  expect(evaluateModule).toHaveBeenCalledTimes(1);
  expect((await screen.findByRole("alert")).textContent).toContain("learner crash");
  expect(server.release).not.toHaveBeenCalled();

  unmount();
  expect(server.release).toHaveBeenCalledTimes(1);
});
