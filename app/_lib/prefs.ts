import { APP_ID } from "./constants";
import type { SetId } from "./problem-set";

export const HIDDEN_COOKIE = `${APP_ID}-hidden`;
// The problems whose sidebar was last on Files. A cookie, so the server renders that panel and README never shows first.
export const filesPanelCookie = (set: SetId) => `${set}-files-panel`;

// "." separates slugs: a comma is not allowed in a cookie value.
export function parseSlugSet(value: string | undefined): Record<string, boolean> {
  return Object.fromEntries((value ?? "").split(".").filter(Boolean).map((slug) => [slug, true]));
}

export function serializeSlugSet(done: Record<string, boolean>): string {
  return Object.keys(done)
    .filter((slug) => done[slug])
    .join(".");
}

export function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=31536000; samesite=lax`;
}

export function readCookie(name: string): string | undefined {
  return document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}
