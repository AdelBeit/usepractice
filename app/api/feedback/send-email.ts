import { createHash } from "node:crypto";
import { APP_NAME, FEEDBACK_SERVICE_TIMEOUT_MS } from "../../_lib/constants";
import type { FeedbackRequest } from "../../_lib/feedback";

// Resend's shared test address. It can only send to the email address of the Resend account.
const FROM = `${APP_NAME} feedback <onboarding@resend.dev>`;

const toBase64 = (text: string) => Buffer.from(text, "utf8").toString("base64");

export async function sendFeedbackEmail(feedback: FeedbackRequest, browser: string, { apiKey, to }: { apiKey: string; to: string }) {
  const { message, email, page, issues, code, screenshot } = feedback;
  const body = JSON.stringify({
    from: FROM,
    to,
    subject: `Feedback: ${page}`,
    ...(email ? { reply_to: email } : {}),
    text: [message, `Page: ${page}`, `Browser: ${browser}`, `Reply to: ${email || "not given"}`, `Recent errors and warnings:\n${issues.join("\n\n") || "none"}`].join("\n\n"),
    attachments: [
      ...(screenshot ? [{ filename: "screenshot.jpg", content: screenshot }] : []),
      ...(code ? [{ filename: "code.txt", content: toBase64(code) }] : []),
    ],
  });
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      // The same feedback sent again, such as after a timeout, arrives as one email.
      "Idempotency-Key": createHash("sha256").update(body).digest("hex"),
    },
    body,
    signal: AbortSignal.timeout(FEEDBACK_SERVICE_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`The email service answered ${response.status}`);
}
