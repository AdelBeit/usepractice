import { parseFeedback } from "./parse-feedback";
import { countSent, isRateLimited } from "./rate-limit";
import { sendFeedbackEmail } from "./send-email";
import { isHuman } from "./verify-human";

const answer = (status: number) => new Response(null, { status });

export async function POST(request: Request) {
  const { RESEND_API_KEY: apiKey, FEEDBACK_FROM_EMAIL: from, FEEDBACK_TO_EMAIL: to, TURNSTILE_SECRET_KEY: secret } = process.env;
  if (!apiKey || !from || !to || !secret) {
    console.error("Feedback is not set up: an environment variable is missing");
    return answer(503);
  }

  const feedback = parseFeedback(await request.json().catch(() => null));
  if (!feedback) return answer(400);
  // A bot is told it worked, so it does not try another way.
  if (feedback.trap) return answer(204);

  const sender = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (isRateLimited(sender)) return answer(429);

  try {
    if (!(await isHuman(feedback.turnstileToken, secret))) return answer(403);
    await sendFeedbackEmail(feedback, request.headers.get("user-agent") ?? "unknown", { apiKey, from, to });
    countSent(sender);
  } catch (error) {
    console.error("Feedback was not sent:", error instanceof Error ? error.message : "unknown error");
    return answer(502);
  }
  return answer(204);
}
