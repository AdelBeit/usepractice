import { useEffect, useRef } from "react";
import { isMacPlatform } from "./platform";

type ShortcutOptions = {
  modifier?: "Mod" | "Alt";
  shift?: boolean;
  when?: (event: KeyboardEvent) => boolean;
};

export function shortcut(key: string, description: string, { modifier, shift = false, when }: ShortcutOptions = {}) {
  const modifierLabel = modifier === "Mod" ? "Ctrl/Cmd" : modifier === "Alt" ? "Alt/Option" : "";
  const combo = [modifierLabel, shift ? "Shift" : "", key].filter(Boolean).join("+");
  const code = key === "/" ? "Slash" : `Key${key}`;

  function match(event: KeyboardEvent) {
    if (when && !when(event)) return false;
    if (modifier === "Mod") {
      const mac = isMacPlatform();
      const hasPlatformModifier = mac ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
      if (!hasPlatformModifier || event.altKey || event.shiftKey !== shift) return false;
    } else if (event.metaKey || event.ctrlKey || event.altKey !== (modifier === "Alt")) {
      return false;
    }

    // Option and shifted chords can change the character reported by event.key.
    if (modifier && (shift || modifier === "Alt")) {
      if (event.shiftKey !== shift) return false;
      if (key === "/") {
        // Some key emulators omit event.code for Shift+/.
        return !event.isComposing && (event.code === code || event.key === "?" || event.key === "/");
      }
      return event.code === code;
    }
    if (modifier) return event.key.toLowerCase() === key.toLowerCase();
    if (event.isComposing || isTypingTarget(event.target)) return false;
    // Slash and question mark can require different modifiers across layouts.
    if (key === "/") return event.key === (shift ? "?" : "/");
    return event.shiftKey === shift && event.key.toLowerCase() === key.toLowerCase();
  }

  return { combo, description, match };
}

export function isTypingTarget(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

export function useDocumentKeydown(handler: (event: KeyboardEvent) => void) {
  const latest = useRef(handler);

  useEffect(() => {
    latest.current = handler;
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => latest.current(event);
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);
}
