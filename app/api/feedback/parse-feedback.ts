import {
  FEEDBACK_CODE_MAX_LENGTH,
  FEEDBACK_EMAIL_MAX_LENGTH,
  FEEDBACK_MESSAGE_MAX_LENGTH,
  FEEDBACK_PAGE_MAX_LENGTH,
  FEEDBACK_SCREENSHOT_MAX_LENGTH,
  RECENT_ISSUE_MAX_LENGTH,
  RECENT_ISSUES_LIMIT,
} from "../../_lib/constants";
import type { FeedbackRequest } from "../../_lib/feedback";

const isText = (value: unknown, maxLength: number): value is string => typeof value === "string" && value.length <= maxLength;

const isEmail = (value: string) => /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(value);

// Every base64 JPEG starts with these characters.
const isJpeg = (value: string) => value.startsWith("/9j/") && /^[A-Za-z0-9+/]+={0,2}$/.test(value);

// Anyone can call the route, so nothing is taken from the body without checking it. Null means the body is not valid.
export function parseFeedback(body: unknown): FeedbackRequest | null {
  if (typeof body !== "object" || body === null) return null;
  const { message, email, page, issues, code, screenshot, website, turnstileToken } = body as Record<string, unknown>;

  if (!isText(message, FEEDBACK_MESSAGE_MAX_LENGTH) || message.trim() === "") return null;
  if (!isText(email, FEEDBACK_EMAIL_MAX_LENGTH) || (email !== "" && !isEmail(email))) return null;
  if (!isText(page, FEEDBACK_PAGE_MAX_LENGTH) || !/^\/[\w\-/]*$/.test(page)) return null;
  if (!Array.isArray(issues) || issues.length > RECENT_ISSUES_LIMIT || !issues.every((issue) => isText(issue, RECENT_ISSUE_MAX_LENGTH))) return null;
  if (!isText(code, FEEDBACK_CODE_MAX_LENGTH)) return null;
  if (screenshot !== null && (!isText(screenshot, FEEDBACK_SCREENSHOT_MAX_LENGTH) || !isJpeg(screenshot))) return null;
  if (typeof website !== "string" || typeof turnstileToken !== "string") return null;

  return { message, email, page, issues, code, screenshot, website, turnstileToken };
}
