import { useSyncExternalStore } from "react";

// A combo names both platforms as "Ctrl/Cmd", "Alt/Option", or "keys (Mac: other keys)".
export function keyLabel(combo: string, mac: boolean) {
  const [, others, onMac] = /^(.*) \(Mac: (.*)\)$/.exec(combo) ?? [combo, combo, combo];
  return (mac ? onMac : others).replaceAll("Ctrl/Cmd", mac ? "Cmd" : "Ctrl").replaceAll("Alt/Option", mac ? "Option" : "Alt");
}

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);
const neverChanges = () => () => {};

// The server cannot know the platform, so it renders the non-Mac names and a Mac corrects them after hydration.
export function useKeyLabel() {
  const mac = useSyncExternalStore(neverChanges, isMac, () => false);
  return (combo: string) => keyLabel(combo, mac);
}
