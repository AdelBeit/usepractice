"use client";

import { DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react";
import { X } from "lucide-react";
import { useState } from "react";
import { BlockingDialog } from "./BlockingDialog";
import { isCommandAvailable, useCommand } from "./command-registry";
import { useKeyLabel } from "./key-labels";
import { EDITOR_SHORTCUTS, helpDocs } from "./shortcut-list";
import type { ShortcutDoc } from "./shortcut-list";

function ShortcutTable({ docs }: { docs: ShortcutDoc[] }) {
  const keyLabel = useKeyLabel();

  return (
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr className="border-b border-current/20 text-left">
          <th className="py-2 pr-4 font-semibold">Shortcut</th>
          <th className="py-2 font-semibold">Action</th>
        </tr>
      </thead>
      <tbody>
        {docs.map(({ combo, description }) => (
          <tr key={combo} className="border-b border-current/10 last:border-0">
            <td className="whitespace-nowrap py-2 pr-4">
              <kbd className="rounded border border-current/30 px-1.5 py-0.5 font-mono text-xs">{keyLabel(combo)}</kbd>
            </td>
            <td className="py-2">{description}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Its own component so that closing the dialog collapses the list again.
function EditorShortcuts() {
  const [all, setAll] = useState(false);

  return (
    <section className="mt-6">
      <h3 className="mb-1 font-semibold">Editor shortcuts</h3>
      <ShortcutTable docs={all ? [...EDITOR_SHORTCUTS.common, ...EDITOR_SHORTCUTS.more] : EDITOR_SHORTCUTS.common} />
      <button
        type="button"
        onClick={() => setAll(!all)}
        aria-expanded={all}
        className="mt-3 rounded border border-current/30 px-3 py-1 text-sm hover:border-current"
      >
        {all ? "Show less" : "Show more"}
      </button>
    </section>
  );
}

export function ShortcutsHelp() {
  const [open, setOpen] = useState(false);
  const [hasEditor, setHasEditor] = useState(true);

  // Checked on each open, because the dialog lives in layouts shared by pages with and without an editor.
  useCommand("toggleHelp", () => {
    setHasEditor(isCommandAvailable("openEditor"));
    setOpen((current) => !current);
  });

  return (
    <BlockingDialog allow="toggleHelp" open={open} onClose={() => setOpen(false)} className="relative z-40">
      <DialogBackdrop className="fixed inset-0 bg-black/10 backdrop-blur-sm" />
      <div className="fixed inset-0 grid place-items-center overflow-y-auto px-4 py-8">
        <DialogPanel className="w-full max-w-2xl rounded border border-current/30 bg-(--surface) p-5 shadow-2xl">
          <div className="mb-3 flex items-center justify-between gap-3">
            <DialogTitle as="h2">Keyboard shortcuts</DialogTitle>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="rounded border border-current/30 p-1.5 hover:border-current"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
          <ShortcutTable docs={helpDocs(hasEditor)} />
          {hasEditor ? <EditorShortcuts /> : null}
        </DialogPanel>
      </div>
    </BlockingDialog>
  );
}
