"use client";

import { DialogBackdrop, DialogPanel } from "@headlessui/react";
import { BlockingDialog } from "./BlockingDialog";
import type { ProblemItem } from "./problem-set";
import { ProblemSearch } from "./ProblemSearch";

export function ProblemSpotlight({
  open,
  onClose,
  items,
  done,
}: {
  open: boolean;
  onClose: () => void;
  items: ProblemItem[];
  done: Record<string, boolean>;
}) {
  return (
    <BlockingDialog open={open} onClose={onClose} className="relative z-40">
      <DialogBackdrop className="fixed inset-0 bg-black/10 backdrop-blur-sm" />
      <div className="fixed inset-x-0 top-[12vh] flex justify-center px-4">
        <DialogPanel className="flex w-full max-w-xl flex-col rounded border border-current/30 bg-(--surface) shadow-2xl">
          <ProblemSearch items={items} done={done} variant="overlay" autoFocus onClose={onClose} />
        </DialogPanel>
      </div>
    </BlockingDialog>
  );
}
