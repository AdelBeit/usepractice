"use client";

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react";
import { useEffect, useId, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { availableCommands, runCommand, useCommand } from "./command-registry";
import { useKeyLabel } from "./key-labels";
import { matchLabel } from "./palette-match";
import type { MatchRange } from "./palette-match";
import { orderItems, readRecent, rememberRecent } from "./palette-recent";
import { COMMANDS } from "./shortcut-list";
import type { CommandId } from "./shortcut-list";
import { THEMES } from "./themes";
import { useTheme } from "./useTheme";

// The palette opens with this typed in. Commands list only while it is the first character.
const COMMAND_PREFIX = ">";

type PaletteItem = { id: string; label: string; shortcut?: string };

// A title shows only while another section is shown too.
type PaletteSection = { title: string; items: PaletteItem[] };

type PaletteListProps = {
  sections: PaletteSection[];
  label: string;
  placeholder: string;
  empty: string;
  onPick: (id: string) => void;
};

function Highlighted({ text, ranges }: { text: string; ranges: MatchRange[] }) {
  const parts: ReactNode[] = [];
  let end = 0;
  for (const range of ranges) {
    parts.push(text.slice(end, range.start));
    parts.push(
      <mark key={range.start} className="bg-transparent font-bold text-inherit underline decoration-(--accent) decoration-2 underline-offset-2">
        {text.slice(range.start, range.end)}
      </mark>,
    );
    end = range.end;
  }
  parts.push(text.slice(end));
  return parts;
}

function PaletteList({ sections, label, placeholder, empty, onPick }: PaletteListProps) {
  const keyLabel = useKeyLabel();
  const idPrefix = useId();
  const [query, setQuery] = useState(COMMAND_PREFIX);
  const [active, setActive] = useState(0);
  const commandQuery = query.startsWith(COMMAND_PREFIX) ? query.slice(COMMAND_PREFIX.length).trim() : null;
  const shownSections =
    commandQuery === null
      ? []
      : sections
          .map((section) => ({
            ...section,
            items: section.items.flatMap((item) => {
              const ranges = matchLabel(commandQuery, item.label);
              return ranges ? [{ ...item, ranges }] : [];
            }),
          }))
          .filter((section) => section.items.length > 0);
  const shown = shownSections.flatMap((section) => section.items);
  const optionId = (index: number) => `${idPrefix}-option-${index}`;

  useEffect(() => {
    document.getElementById(optionId(active))?.scrollIntoView({ block: "nearest" });
  });

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const last = shown.length - 1;
    const move = { ArrowDown: active >= last ? 0 : active + 1, ArrowUp: active <= 0 ? last : active - 1 }[event.key];
    if (move !== undefined) {
      event.preventDefault();
      if (shown.length > 0) setActive(move);
    } else if (event.key === "Enter" && shown[active]) {
      event.preventDefault();
      onPick(shown[active].id);
    }
  }

  return (
    <>
      <input
        role="combobox"
        aria-label={label}
        aria-expanded="true"
        aria-controls={shown.length > 0 ? `${idPrefix}-list` : undefined}
        aria-autocomplete="list"
        aria-activedescendant={shown[active] ? optionId(active) : undefined}
        autoFocus
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
        className="w-full rounded-none border-0 bg-transparent px-4 py-3.5 text-base outline-none placeholder:opacity-60"
      />
      {shown.length === 0 ? <p className="border-t border-current/20 px-4 py-3 text-sm opacity-70">{empty}</p> : null}
      <div id={`${idPrefix}-list`} role="listbox" aria-label={label} className="min-h-0 overflow-auto border-t border-current/20 p-1 text-sm empty:hidden">
        {shownSections.map((section, sectionIndex) => {
          const start = shownSections.slice(0, sectionIndex).reduce((count, previous) => count + previous.items.length, 0);
          const options = section.items.map((item, offset) => {
            const index = start + offset;
            return (
              <div
                key={item.id}
                id={optionId(index)}
                role="option"
                aria-selected={index === active}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onPick(item.id)}
                className={`flex cursor-pointer items-center gap-6 rounded px-3 py-1.5 ${index === active ? "bg-current/10" : "hover:bg-current/5"}`}
              >
                <span className="min-w-0 truncate">
                  <Highlighted text={item.label} ranges={item.ranges} />
                </span>
                {item.shortcut ? (
                  <kbd aria-hidden="true" className="ml-auto shrink-0 rounded border border-current/30 px-1.5 font-mono text-xs opacity-50">
                    {keyLabel(item.shortcut)}
                  </kbd>
                ) : null}
              </div>
            );
          });
          if (shownSections.length === 1) return options;
          const titleId = `${idPrefix}-section-${sectionIndex}`;
          return (
            <div key={section.title} role="group" aria-labelledby={titleId} className={sectionIndex > 0 ? "mt-1 border-t border-current/20 pt-1" : ""}>
              <div id={titleId} aria-hidden="true" className="px-3 pb-0.5 pt-1 text-xs opacity-70">
                {section.title}
              </div>
              {options}
            </div>
          );
        })}
      </div>
    </>
  );
}

const THEME_ITEM = "theme:";

// "Change theme" is followed by one item per theme, which switches to it without the dialog.
function commandItems(): PaletteItem[] {
  return availableCommands()
    .filter((id) => id !== "openPalette")
    .flatMap((id) => [
      { id, label: COMMANDS[id].label, shortcut: COMMANDS[id].docs[0]?.combo },
      ...(id === "changeTheme" ? THEMES.map((theme) => ({ id: THEME_ITEM + theme.id, label: `Change theme: ${theme.name}` })) : []),
    ]);
}

export function CommandPalette() {
  const { setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [sections, setSections] = useState<PaletteSection[]>([]);

  useCommand("openPalette", () => {
    const { recent, rest } = orderItems(commandItems(), readRecent());
    setSections([
      { title: "recently used", items: recent },
      { title: "other commands", items: rest },
    ]);
    setOpen((current) => !current);
  });

  function run(id: string) {
    setOpen(false);
    rememberRecent(id);
    if (id.startsWith(THEME_ITEM)) {
      setTheme(id.slice(THEME_ITEM.length));
      return;
    }
    // Waits for the dialog to hand focus back, so a command that moves focus keeps it.
    setTimeout(() => runCommand(id as CommandId));
  }

  return (
    <Dialog open={open} onClose={() => setOpen(false)} className="relative z-40">
      <DialogBackdrop className="fixed inset-0 bg-black/10 backdrop-blur-sm" />
      <div className="fixed inset-x-0 top-[12vh] flex justify-center px-4">
        <DialogPanel className="flex max-h-[76vh] w-full max-w-xl flex-col rounded border border-current/30 bg-(--surface) shadow-2xl">
          <DialogTitle className="sr-only">Command palette</DialogTitle>
          <PaletteList sections={sections} label="Commands" placeholder="type a command" empty="No matching commands" onPick={run} />
        </DialogPanel>
      </div>
    </Dialog>
  );
}
