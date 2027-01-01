// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { FEEDBACK_RATE_LIMIT } from "../../_lib/constants";
import type { FeedbackRequest } from "../../_lib/feedback";
import { POST } from "./route";

const FEEDBACK: FeedbackRequest = {
  message: "The timer never stops",
  email: "learner@example.com",
  page: "/drills/stopwatch",
  issues: ["console.error: boom"],
  code: "// page.tsx\nexport {};",
  screenshot: "/9j/AAAA",
  trap: "",
  turnstileToken: "token",
};

const fetchMock = vi.fn<typeof fetch>();
const post = (body: unknown, sender = "192.0.2.1") =>
  POST(new Request("http://localhost/api/feedback", { method: "POST", headers: { "x-forwarded-for": sender }, body: JSON.stringify(body) }));
const emails = () => fetchMock.mock.calls.filter(([url]) => String(url).includes("resend"));

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("RESEND_API_KEY", "key");
  vi.stubEnv("FEEDBACK_FROM_EMAIL", "sender@example.com");
  vi.stubEnv("FEEDBACK_TO_EMAIL", "owner@example.com");
  vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("emails the feedback with the screenshot and code attached", async () => {
  fetchMock.mockImplementation(async () => Response.json({ success: true }));
  expect((await post(FEEDBACK)).status).toBe(204);

  const email = JSON.parse(String(emails()[0][1]?.body));
  expect(email).toMatchObject({ from: expect.stringContaining("<sender@example.com>"), to: "owner@example.com", reply_to: "learner@example.com", subject: "Feedback: /drills/stopwatch" });
  expect(email.text).toContain("console.error: boom");
  expect(email.attachments).toEqual([
    { filename: "screenshot.jpg", content: "/9j/AAAA" },
    { filename: "code.txt", content: Buffer.from(FEEDBACK.code).toString("base64") },
  ]);
});

it("sends nothing when the human check fails", async () => {
  fetchMock.mockImplementation(async () => Response.json({ success: false }));
  expect((await post(FEEDBACK, "192.0.2.3")).status).toBe(403);
  expect(emails()).toEqual([]);
});

it("sends nothing for a body it does not accept", async () => {
  const bodies = [null, { ...FEEDBACK, message: " " }, { ...FEEDBACK, email: "a@b.co, c@d.co" }, { ...FEEDBACK, page: "/x\nBcc: a@b.co" }, { ...FEEDBACK, screenshot: "PHNjcmlwdD4=" }];
  for (const body of bodies) expect((await post(body)).status).toBe(400);
  expect(fetchMock).not.toHaveBeenCalled();
});

it("limits messages that were sent, not tries that failed", async () => {
  const sender = "192.0.2.2";
  fetchMock.mockRejectedValue(new Error("offline"));
  for (let i = 0; i <= FEEDBACK_RATE_LIMIT; i++) expect((await post(FEEDBACK, sender)).status).toBe(502);

  fetchMock.mockImplementation(async () => Response.json({ success: true }));
  for (let i = 0; i < FEEDBACK_RATE_LIMIT; i++) expect((await post(FEEDBACK, sender)).status).toBe(204);
  expect((await post(FEEDBACK, sender)).status).toBe(429);
});
