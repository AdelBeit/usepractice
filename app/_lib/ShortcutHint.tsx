"use client";

import { useAltHeld } from "./alt-held";
import { useKeyLabel } from "./key-labels";
import { COMMANDS } from "./shortcut-list";
import type { CommandId } from "./shortcut-list";

export function useShortcutOf() {
  const keyLabel = useKeyLabel();
  return (id: CommandId): string | undefined => {
    const combo = COMMANDS[id].docs[0]?.combo;
    return combo && keyLabel(combo);
  };
}

// The command's shortcut, shown only while Alt/Option is held. The control's tooltip carries it the rest of the time.
export function ShortcutHint({ command, className }: { command: CommandId; className: string }) {
  const held = useAltHeld((state) => state.held);
  const shortcutOf = useShortcutOf();

  return held ? (
    <kbd aria-hidden="true" className={`pointer-events-none absolute z-10 whitespace-nowrap rounded border border-current/30 bg-(--surface) px-1 font-mono text-[0.6875rem] font-normal ${className}`}>
      {shortcutOf(command)}
    </kbd>
  ) : null;
}
