"use client";

import { Check, Lock, X } from "lucide-react";
import type { MouseEvent } from "react";
import type { CommandId } from "./shortcut-list";
import { ShortcutHint, useShortcutOf } from "./ShortcutHint";

export type TabItem = {
  key: string;
  label: string;
  panelId: string;
  selected: boolean;
  onSelect: () => void;
  onClose?: () => void;
  readOnly?: boolean;
  command?: CommandId;
};

type TabButtonProps = {
  tab: TabItem;
  id: string;
  focusable: boolean;
  saved: boolean;
  onClosed: () => void;
};

export function TabButton({ tab, id, focusable, saved, onClosed }: TabButtonProps) {
  const { label, panelId, selected, onSelect, onClose, readOnly, command } = tab;
  const name = readOnly ? `${label} (read-only)` : label;
  const shortcutOf = useShortcutOf();

  // Middle-click closes the tab, as in an editor. Pressing it would otherwise start the browser's autoscroll.
  function closeOnMiddleClick(event: MouseEvent) {
    if (event.button !== 1 || !onClose) return;
    event.preventDefault();
    onClose();
  }

  return (
    <div
      role="presentation"
      data-selected={selected ? "" : undefined}
      onMouseDown={(event) => event.button === 1 && event.preventDefault()}
      onAuxClick={closeOnMiddleClick}
      className="group/tab relative flex shrink-0 items-stretch hover:bg-current/5 after:pointer-events-none after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-current/60 after:opacity-0 data-selected:bg-current/5 data-selected:shadow-[inset_0_1px_5px_rgb(0_0_0/14%)] data-selected:after:opacity-100"
    >
      <button
        type="button"
        role="tab"
        id={id}
        aria-selected={selected}
        aria-controls={panelId}
        tabIndex={focusable ? 0 : -1}
        title={command ? `${name} (${shortcutOf(command)})` : name}
        onClick={onSelect}
        className={`group/tab-trigger flex items-center gap-1.5 whitespace-nowrap rounded-none border-0 py-0 pl-3 text-sm focus-visible:outline-hidden ${onClose ? "pr-1" : "pr-3"} ${selected ? "font-semibold" : "font-medium"}`}
      >
        {readOnly ? <Lock aria-hidden="true" className="size-3.5 shrink-0" /> : null}
        <span className="max-w-64 truncate decoration-2 underline-offset-4 group-focus-visible/tab-trigger:underline">{label}</span>
        {command ? <ShortcutHint command={command} className="top-0.5 right-1" /> : null}
        {readOnly ? <span className="sr-only">{" (read-only)"}</span> : null}
      </button>
      {onClose ? (
        <button
          type="button"
          aria-label={`Close ${label}`}
          title={`Close ${label}`}
          tabIndex={selected ? 0 : -1}
          onClick={(event) => {
            onClose();
            if (event.detail === 0) onClosed();
          }}
          className="relative my-auto mr-1.5 flex size-5 items-center justify-center rounded border-0 p-0 opacity-60 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-current"
        >
          <X aria-hidden="true" className={`size-3.5 transition-opacity ${saved ? "opacity-0 duration-150 group-focus-within/tab:opacity-100 group-hover/tab:opacity-100" : "duration-700"}`} />
          <Check aria-hidden="true" className={`absolute size-3.5 transition-opacity ${saved ? "opacity-100 duration-150 group-focus-within/tab:opacity-0 group-hover/tab:opacity-0" : "opacity-0 duration-700"}`} />
        </button>
      ) : null}
    </div>
  );
}
