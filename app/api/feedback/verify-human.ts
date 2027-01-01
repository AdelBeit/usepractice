import { FEEDBACK_SERVICE_TIMEOUT_MS } from "../../_lib/constants";

export async function isHuman(token: string, secret: string) {
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token }),
    signal: AbortSignal.timeout(FEEDBACK_SERVICE_TIMEOUT_MS),
  });
  const result: { success?: boolean } = await response.json();
  return result.success === true;
}
