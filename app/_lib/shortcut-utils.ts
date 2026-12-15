import { useEffect, useRef } from "react";
import { isMacPlatform } from "./platform";

function hasPlatformModifier(event: KeyboardEvent) {
  return isMacPlatform() ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
}

export function isModShortcut(event: KeyboardEvent, key: string) {
  return hasPlatformModifier(event) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === key;
}

// Matched by `event.code`, because Shift changes `event.key` on some layouts.
export function isModShiftShortcut(event: KeyboardEvent, code: string) {
  return hasPlatformModifier(event) && event.shiftKey && !event.altKey && event.code === code;
}

// Matched by `event.code`, because Option+Z types a different character on a Mac.
export function isAltShortcut(event: KeyboardEvent, code: string) {
  return event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && event.code === code;
}

export function isAltShiftShortcut(event: KeyboardEvent, code: string) {
  return event.altKey && event.shiftKey && !event.ctrlKey && !event.metaKey && event.code === code;
}

// Alt/Option+? works anywhere. A bare ? only works outside text fields. The Alt form matches `event.code`, because Option+Shift+/ types a different character on a Mac.
export function isHelpShortcut(event: KeyboardEvent) {
  if (event.ctrlKey || event.metaKey || event.isComposing) return false;
  if (event.altKey) {
    // Some key emulators report Shift+/ as "/" with no code.
    return event.shiftKey && (event.code === "Slash" || event.key === "?" || event.key === "/");
  }
  return event.key === "?" && !isTypingTarget(event.target);
}

export function isPlainKey(event: KeyboardEvent, key: string) {
  if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return false;
  // Some keyboard layouts need Shift to type "/".
  if (event.key.toLowerCase() !== key || (key !== "/" && event.shiftKey)) return false;
  return !isTypingTarget(event.target);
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
