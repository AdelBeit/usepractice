// What the feedback form sends. `screenshot` is a base64 JPEG, and `website` is a hidden field that only bots fill in.
export type FeedbackRequest = {
  message: string;
  email: string;
  page: string;
  issues: string[];
  code: string;
  screenshot: string | null;
  website: string;
  turnstileToken: string;
};
