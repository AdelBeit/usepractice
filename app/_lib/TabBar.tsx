"use client";

import { useEffect, useRef } from "react";
import type { KeyboardEvent, ReactNode, WheelEvent } from "react";
import { useShortcutOf } from "./ShortcutHint";
import { TabButton } from "./TabButton";
import type { TabItem } from "./TabButton";
import { useSavedFlash } from "./useSavedFlash";

export const tabDomId = (idPrefix: string, key: string) => `${idPrefix}-tab-${key}`;

const WHEEL_LINE_PX = 16;

type TabBarProps = { idPrefix: string; tabs: TabItem[]; actions: ReactNode };

export function TabBar({ idPrefix, tabs, actions }: TabBarProps) {
  const shortcutOf = useShortcutOf();
  const list = useRef<HTMLDivElement>(null);
  const selectedKey = tabs.find((tab) => tab.selected)?.key;
  const saved = useSavedFlash();

  useEffect(() => {
    list.current?.querySelector('[role="tab"][aria-selected="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [selectedKey]);

  // A closed tab takes its focus with it, so move focus to the tab now shown, or to the empty state.
  function restoreFocus() {
    setTimeout(() => {
      const target =
        list.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]') ??
        list.current?.closest("main")?.querySelector<HTMLElement>("[data-empty-tabs] button") ??
        list.current?.querySelector<HTMLElement>('[role="tab"]');
      target?.focus();
    }, 0);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(list.current?.querySelectorAll<HTMLElement>('[role="tab"]') ?? []);
    const current = buttons.indexOf(event.target as HTMLElement);
    if (current < 0) return;

    if (event.key === "Delete") {
      const { onClose } = tabs[current];
      if (!onClose) return;
      event.preventDefault();
      onClose();
      restoreFocus();
      return;
    }

    const next = { ArrowRight: (current + 1) % buttons.length, ArrowLeft: (current - 1 + buttons.length) % buttons.length, Home: 0, End: buttons.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs[next].onSelect();
    buttons[next].focus();
  }

  // A plain mouse wheel only scrolls vertically, so turn it sideways for the tab strip.
  // Firefox reports a wheel notch as a few lines (deltaMode 1), not pixels, so scale it.
  function onWheel(event: WheelEvent<HTMLDivElement>) {
    if (event.deltaX !== 0 || event.shiftKey || !list.current) return;
    list.current.scrollLeft += event.deltaMode === 1 ? event.deltaY * WHEEL_LINE_PX : event.deltaY;
  }

  return (
    <div className="practice-grain relative flex h-10 shrink-0 items-stretch gap-3 border-b border-current/10 pr-4 sm:gap-6 sm:pr-6">
      <div className="flex min-w-0 items-stretch">
        <span role="status" className="sr-only">
          {saved ? "Saved in this browser" : ""}
        </span>
        <div
          ref={list}
          role="tablist"
          aria-label="Open tabs"
          title={`Switch tab: ${shortcutOf("previousTab")} and ${shortcutOf("nextTab")}`}
          onKeyDown={onKeyDown}
          onWheel={onWheel}
          className="tab-scrollbar flex min-w-0 overflow-x-auto"
        >
          {tabs.map((tab, index) => (
            <TabButton key={tab.key} tab={tab} id={tabDomId(idPrefix, tab.key)} focusable={tab.selected || (selectedKey === undefined && index === 0)} saved={saved && tab.selected} onClosed={restoreFocus} />
          ))}
        </div>
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-2 text-sm sm:gap-4">
        {actions}
      </div>
    </div>
  );
}
