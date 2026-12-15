import { create } from "zustand";

export const useAltHeld = create(() => ({ held: false }));

export function releaseAlt() {
  useAltHeld.setState({ held: false });
}

export function trackAlt(event: KeyboardEvent) {
  // Alt on its own would otherwise move focus to the browser's menu on Windows.
  if (event.key === "Alt") event.preventDefault();
  // AltGr reports Ctrl+Alt, and is used for typing.
  useAltHeld.setState({ held: event.altKey && !event.ctrlKey && !(event.type === "keyup" && event.key === "Alt") });
}
