"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { blockCommands } from "./command-registry";
import type { CommandId } from "./shortcut-list";

// While mounted, turns every keyboard shortcut off except `allow`, the one that closes it. Wrap any overlay that blocks the page.
export function ShortcutBlocker({ allow, children }: { allow?: CommandId; children?: ReactNode }) {
  useEffect(() => blockCommands(allow), [allow]);
  return children;
}
