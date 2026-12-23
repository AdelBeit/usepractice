"use client";

import { useEffect, useId, useLayoutEffect, useRef } from "react";
import type { KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { ShortcutBlocker } from "./ShortcutBlocker";

export type MenuItem = {
  id: string;
  label: string;
  // One letter that picks the item while the menu is open.
  accelerator: string;
  // Shown instead of the accelerator, for an item that also has a page-wide shortcut.
  shortcut?: string;
  disabledReason?: string;
  onSelect: () => void;
};

type ContextMenuProps = {
  label: string;
  x: number;
  y: number;
  items: MenuItem[];
  onClose: (restoreFocus: boolean) => void;
};

const EDGE = 8;

export function ContextMenu({ label, x, y, items, onClose }: ContextMenuProps) {
  const menu = useRef<HTMLDivElement>(null);
  const idPrefix = useId();
  const onCloseRef = useRef(onClose);

  useLayoutEffect(() => {
    onCloseRef.current = onClose;
  });

  useLayoutEffect(() => {
    const element = menu.current;
    if (!element) return;
    const { width, height } = element.getBoundingClientRect();
    element.style.left = `${Math.max(EDGE, Math.min(x, window.innerWidth - width - EDGE))}px`;
    element.style.top = `${Math.max(EDGE, Math.min(y, window.innerHeight - height - EDGE))}px`;
    element.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true });
  }, [x, y]);

  useEffect(() => {
    const inside = (target: EventTarget | null) => target instanceof Node && Boolean(menu.current?.contains(target));
    const onPointerDown = (event: PointerEvent) => {
      if (!inside(event.target)) onCloseRef.current(false);
    };
    const onScroll = (event: Event) => {
      if (!inside(event.target)) onCloseRef.current(true);
    };
    const onLeave = () => onCloseRef.current(false);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  function run(item: MenuItem | undefined) {
    if (!item || item.disabledReason) return;
    onClose(false);
    item.onSelect();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // Plain keys belong to the menu, so the page's single-key shortcuts do not fire while it is open.
    event.stopPropagation();
    const elements = Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const current = elements.indexOf(document.activeElement as HTMLElement);
    const last = elements.length - 1;
    const move = { ArrowDown: current >= last ? 0 : current + 1, ArrowUp: current <= 0 ? last : current - 1, Home: 0, End: last }[event.key];

    if (move !== undefined) {
      event.preventDefault();
      elements[move]?.focus();
    } else if (event.key === "Escape" || event.key === "Tab") {
      event.preventDefault();
      onClose(true);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      run(items[current]);
    } else if (event.key.length === 1) {
      const item = items.find((candidate) => candidate.accelerator.toLowerCase() === event.key.toLowerCase());
      if (!item) return;
      event.preventDefault();
      run(item);
    }
  }

  return createPortal(
    <div
      ref={menu}
      role="menu"
      aria-label={label}
      onKeyDown={onKeyDown}
      onContextMenu={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
      className="fixed left-0 top-0 z-50 min-w-56 max-w-80 rounded-lg border border-current/20 bg-(--surface) p-1 text-sm shadow-lg"
    >
      <ShortcutBlocker />
      {items.map((item) => {
        const reasonId = `${idPrefix}-${item.id}-reason`;
        return (
          <div
            key={item.id}
            role="menuitem"
            tabIndex={-1}
            aria-disabled={item.disabledReason ? true : undefined}
            aria-describedby={item.disabledReason ? reasonId : undefined}
            aria-keyshortcuts={item.accelerator}
            onClick={() => run(item)}
            onMouseEnter={(event) => event.currentTarget.focus({ preventScroll: true })}
            className="flex cursor-default items-start gap-6 rounded px-3 py-1.5 focus:bg-current/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current"
          >
            <span className="min-w-0">
              <span className={item.disabledReason ? "opacity-50" : undefined}>{item.label}</span>
              {item.disabledReason ? (
                <span id={reasonId} className="block text-xs">
                  {item.disabledReason}
                </span>
              ) : null}
            </span>
            <kbd aria-hidden="true" className={`ml-auto rounded border border-current/30 px-1.5 font-mono text-xs ${item.disabledReason ? "opacity-30" : "opacity-50"}`}>
              {item.shortcut ?? item.accelerator}
            </kbd>
          </div>
        );
      })}
    </div>,
    document.body,
  );
}
