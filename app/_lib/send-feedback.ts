import { FEEDBACK_SEND_ATTEMPTS, FEEDBACK_SEND_TIMEOUT_MS } from "./constants";
import type { FeedbackRequest } from "./feedback";
import type { HumanCheckHandle } from "./HumanCheck";

export type SendResult = "sent" | "failed" | "limited";

// Tries once more if the first try fails. Both tries share one time limit, so the form never waits longer than that.
export async function sendFeedback(feedback: Omit<FeedbackRequest, "turnstileToken">, humanCheck: HumanCheckHandle): Promise<SendResult> {
  const signal = AbortSignal.timeout(FEEDBACK_SEND_TIMEOUT_MS);
  for (let attempt = 0; attempt < FEEDBACK_SEND_ATTEMPTS && !signal.aborted; attempt++) {
    let turnstileToken: string;
    try {
      turnstileToken = await humanCheck.take(signal);
    } catch {
      return "failed";
    }
    const response = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...feedback, turnstileToken } satisfies FeedbackRequest),
      signal,
    }).catch(() => null);
    if (response?.ok) return "sent";
    humanCheck.renew();
    if (response?.status === 429) return "limited";
  }
  return "failed";
}
