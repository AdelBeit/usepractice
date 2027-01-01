import { createHash } from "node:crypto";
import { APP_NAME, FEEDBACK_SERVICE_TIMEOUT_MS } from "../../_lib/constants";
import { feedbackText } from "../../_lib/feedback";
import type { FeedbackRequest } from "../../_lib/feedback";

const toBase64 = (text: string) => Buffer.from(text, "utf8").toString("base64");

export async function sendFeedbackEmail(feedback: FeedbackRequest, browser: string, { apiKey, from, to }: { apiKey: string; from: string; to: string }) {
  const { email, page, code, screenshot } = feedback;
  const body = JSON.stringify({
    from: `${APP_NAME} feedback <${from}>`,
    to,
    subject: `Feedback: ${page}`,
    ...(email ? { reply_to: email } : {}),
    text: feedbackText(feedback, browser),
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
