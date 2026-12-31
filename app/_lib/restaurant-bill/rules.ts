import type { Guest, Item, NewItem } from "./types";

const FLAKY_FAIL_RATE = 0.5;
// Three tries always get through, so an answer that retries never fails by bad luck.
const MAX_FLAKY_FAILURES_IN_A_ROW = 2;

export function withTotals(guest: Pick<Guest, "id" | "name">, items: Item[]): Guest {
  const own = items.filter((item) => item.guestId === guest.id);
  return {
    ...guest,
    itemCount: own.length,
    owesCents: own.filter((item) => !item.paid).reduce((sum, item) => sum + item.priceCents, 0),
  };
}

export function newItemError({ guestId, name, priceCents }: NewItem, guests: Pick<Guest, "id">[]): string | null {
  if (!guests.some((guest) => guest.id === guestId)) return "Unknown guest";
  if (!name?.trim()) return "Name is required";
  if (!Number.isInteger(priceCents) || priceCents <= 0) return "Price must be positive";
  return null;
}

// How many times in a row a flaky request has failed, counting this try. 0 means this try gets through.
export function flakyFailuresAfter(failures: number, roll: number): number {
  return failures < MAX_FLAKY_FAILURES_IN_A_ROW && roll < FLAKY_FAIL_RATE ? failures + 1 : 0;
}
