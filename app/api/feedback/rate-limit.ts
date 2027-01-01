import { FEEDBACK_RATE_LIMIT, FEEDBACK_RATE_WINDOW_MS } from "../../_lib/constants";

// When each sender's recent messages were sent.
const sent = new Map<string, number[]>();

// Each server instance counts on its own, so this only slows down one noisy sender. Turnstile is what stops bots.
export function isRateLimited(sender: string) {
  const since = Date.now() - FEEDBACK_RATE_WINDOW_MS;
  for (const [key, times] of sent) {
    const recent = times.filter((time) => time >= since);
    if (recent.length > 0) sent.set(key, recent);
    else sent.delete(key);
  }
  return (sent.get(sender)?.length ?? 0) >= FEEDBACK_RATE_LIMIT;
}

export function countSent(sender: string) {
  sent.set(sender, [...(sent.get(sender) ?? []), Date.now()]);
}
