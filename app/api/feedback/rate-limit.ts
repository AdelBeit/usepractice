import { FEEDBACK_RATE_LIMIT, FEEDBACK_RATE_WINDOW_MS } from "../../_lib/constants";

const hits = new Map<string, number[]>();

// Each server instance counts on its own, so this only slows down one noisy sender. Turnstile is what stops bots.
export function isRateLimited(sender: string) {
  const since = Date.now() - FEEDBACK_RATE_WINDOW_MS;
  for (const [key, times] of hits) {
    if (times.every((time) => time < since)) hits.delete(key);
  }
  const recent = (hits.get(sender) ?? []).filter((time) => time >= since);
  if (recent.length >= FEEDBACK_RATE_LIMIT) return true;
  hits.set(sender, [...recent, Date.now()]);
  return false;
}
