"use client";

import { useSyncExternalStore } from "react";
import { useKeyLabel } from "./key-labels";
import { COMMANDS } from "./shortcut-list";
import type { CommandId } from "./shortcut-list";

let altHeld = false;
let listeners = 0;

function subscribe(onChange: () => void) {
  function set(next: boolean) {
    altHeld = next;
    onChange();
  }
  function onKey(event: KeyboardEvent) {
    // Alt on its own would otherwise move focus to the browser's menu on Windows.
    if (event.key === "Alt") event.preventDefault();
    // AltGr reports Ctrl+Alt, and is used for typing.
    set(event.altKey && !event.ctrlKey && !(event.type === "keyup" && event.key === "Alt"));
  }
  // The key can be released in another window, such as after Alt+Tab.
  const clear = () => set(false);
  listeners += 1;
  window.addEventListener("keydown", onKey, true);
  window.addEventListener("keyup", onKey, true);
  window.addEventListener("blur", clear);
  return () => {
    // With no badge left listening, the release would be missed, such as after Alt+Left back to the list.
    listeners -= 1;
    if (listeners === 0) altHeld = false;
    window.removeEventListener("keydown", onKey, true);
    window.removeEventListener("keyup", onKey, true);
    window.removeEventListener("blur", clear);
  };
}

export function useShortcutOf() {
  const keyLabel = useKeyLabel();
  return (id: CommandId): string | undefined => {
    const combo = COMMANDS[id].docs[0]?.combo;
    return combo && keyLabel(combo);
  };
}

// The command's shortcut, shown only while Alt/Option is held. The control's tooltip carries it the rest of the time.
export function ShortcutHint({ command, className = "" }: { command: CommandId; className?: string }) {
  const held = useSyncExternalStore(
    subscribe,
    () => altHeld,
    () => false,
  );
  const shortcutOf = useShortcutOf();

  return held ? (
    <kbd aria-hidden="true" className={`pointer-events-none whitespace-nowrap rounded border border-current/30 bg-(--surface) px-1 font-mono text-[0.6875rem] font-normal ${className}`}>
      {shortcutOf(command)}
    </kbd>
  ) : null;
}
