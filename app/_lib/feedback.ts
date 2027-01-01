// Cloudflare's public test key, which always passes.
const TEST_SITE_KEY = "1x00000000000000000000AA";

export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? TEST_SITE_KEY;

// A deployed site without its own key cannot send feedback, so it does not offer it.
export const FEEDBACK_ENABLED = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY !== undefined;

// What the feedback form sends. `screenshot` is a base64 JPEG, and `trap` is a hidden field that only bots fill in. Its name must not be one that autofill knows, or real feedback is dropped.
export type FeedbackRequest = {
  message: string;
  email: string;
  page: string;
  issues: string[];
  code: string;
  screenshot: string | null;
  trap: string;
  turnstileToken: string;
};

type FeedbackText = Pick<FeedbackRequest, "message" | "email" | "page" | "issues">;

export function feedbackText({ message, email, page, issues }: FeedbackText, browser: string) {
  return [message, `Page: ${page}`, `Browser: ${browser}`, `Reply to: ${email || "not given"}`, `Recent errors and warnings:\n${issues.join("\n\n") || "none"}`].join("\n\n");
}
