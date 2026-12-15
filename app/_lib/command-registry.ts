"use client";

import { useEffect, useRef } from "react";
import { releaseAlt, trackAlt } from "./alt-held";
import { COMMANDS } from "./shortcut-list";
import type { CommandId } from "./shortcut-list";
import { useDocumentKeydown } from "./shortcut-utils";

type Handler = () => boolean | void;

// `isAvailable` is checked each time the command is listed or run, so it reflects the page as it is then.
type Registration = { run: Handler; isAvailable: () => boolean };

const registrations = new Map<CommandId, Set<Registration>>();

function availableRegistrations(id: CommandId) {
  return [...(registrations.get(id) ?? [])].filter((registration) => registration.isAvailable());
}

export function isCommandAvailable(id: CommandId) {
  return availableRegistrations(id).length > 0;
}

export function runCommand(id: CommandId): boolean {
  let handled = false;
  availableRegistrations(id).forEach(({ run }) => {
    if (run() !== false) handled = true;
  });
  return handled;
}

// The commands that something on the current page can run now, in the order of `COMMANDS`.
export function availableCommands(): CommandId[] {
  return (Object.keys(COMMANDS) as CommandId[]).filter(isCommandAvailable);
}

export function registerCommand(id: CommandId, registration: Registration) {
  const registered = registrations.get(id) ?? new Set<Registration>();
  registrations.set(id, registered.add(registration));
  return () => {
    registered.delete(registration);
  };
}

// A screen-blocking overlay turns every shortcut off except the one that closes it.
const blockers = new Set<{ allow?: CommandId }>();

export function blockCommands(allow?: CommandId) {
  const blocker = { allow };
  blockers.add(blocker);
  return () => {
    blockers.delete(blocker);
  };
}

const isBlocked = (id: CommandId) => [...blockers].some((blocker) => blocker.allow !== id);

function runCommands(event: KeyboardEvent) {
  for (const id of Object.keys(COMMANDS) as CommandId[]) {
    if (!COMMANDS[id].match(event)) continue;
    // A blocked shortcut is still swallowed, so the browser does not act on it (Ctrl+S would save the page).
    if (isBlocked(id) ? isCommandAvailable(id) : runCommand(id)) event.preventDefault();
  }
}

export function useCommand(id: CommandId, handler: Handler, available = true) {
  const latest = useRef({ handler, available });

  useEffect(() => {
    latest.current = { handler, available };
  });

  useEffect(
    () =>
      registerCommand(id, {
        run: () => latest.current.handler(),
        isAvailable: () => latest.current.available,
      }),
    [id],
  );
}

// The only page-wide key listener. It runs the shortcuts and records whether Alt is held, for the shortcut badges.
export function CommandListener() {
  useDocumentKeydown((event) => {
    trackAlt(event);
    runCommands(event);
  });

  // Alt can also be released in another window, such as after Alt+Tab.
  useEffect(() => {
    document.addEventListener("keyup", trackAlt, true);
    window.addEventListener("blur", releaseAlt);
    return () => {
      document.removeEventListener("keyup", trackAlt, true);
      window.removeEventListener("blur", releaseAlt);
    };
  }, []);

  return null;
}
