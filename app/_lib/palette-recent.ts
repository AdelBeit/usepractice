// Commands run from the palette, most recent first, kept per browser so they come first next time.

import { APP_ID, RECENT_COMMANDS_LIMIT } from "./constants";
import { createStorageStore } from "./storage";

const RECENT_KEY = `${APP_ID}-palette-recent`;
const storage = createStorageStore();

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === RECENT_KEY || event.key === null) storage.forget();
  });
}

export function parseRecent(raw: string | null): string[] {
  let stored: unknown = null;
  try {
    if (raw !== null) stored = JSON.parse(raw);
  } catch {}
  return Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string").slice(0, RECENT_COMMANDS_LIMIT) : [];
}

export function withRecent(recent: string[], id: string): string[] {
  return [id, ...recent.filter((other) => other !== id)].slice(0, RECENT_COMMANDS_LIMIT);
}

export const readRecent = () => parseRecent(storage.read(RECENT_KEY));

export const rememberRecent = (id: string) => storage.write(RECENT_KEY, JSON.stringify(withRecent(readRecent(), id)));

// Recently used items in that order, skipping ids the page does not offer now, then the rest by label.
export function orderItems<Item extends { id: string; label: string }>(items: Item[], recent: string[]) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const used = [...new Set(recent)].flatMap((id) => byId.get(id) ?? []);
  const usedIds = new Set(used.map((item) => item.id));
  const rest = items.filter((item) => !usedIds.has(item.id)).sort((a, b) => a.label.localeCompare(b.label));
  return { recent: used, rest };
}
