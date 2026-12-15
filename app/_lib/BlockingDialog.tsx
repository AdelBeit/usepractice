"use client";

import { Dialog } from "@headlessui/react";
import type { ReactNode } from "react";
import type { CommandId } from "./shortcut-list";
import { ShortcutBlocker } from "./ShortcutBlocker";

type BlockingDialogProps = { open: boolean; onClose: () => void; className?: string; allow?: CommandId; children: ReactNode };

// A dialog that turns the page's shortcuts off while it is open. It drops its content when closed, so the blocker only exists while it shows.
export function BlockingDialog({ allow, children, ...dialog }: BlockingDialogProps) {
  return (
    <Dialog {...dialog}>
      <ShortcutBlocker allow={allow}>{children}</ShortcutBlocker>
    </Dialog>
  );
}
