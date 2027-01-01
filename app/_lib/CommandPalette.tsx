"use client";

import { DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { startNavigation } from "../navigation-state";
import { BlockingDialog } from "./BlockingDialog";
import { availableCommands, runCommand, useCommand } from "./command-registry";
import type { FileEntry } from "./files";
import { useKeyLabel } from "./key-labels";
import { openPaletteFile, paletteFiles } from "./palette-files";
import { matchFiles, matchLabel } from "./palette-match";
import type { MatchRange } from "./palette-match";
import { orderItems, readRecent, rememberRecent } from "./palette-recent";
import { ROW_KINDS, setRows, themeRows } from "./palette-rows";
import type { PaletteItem } from "./palette-rows";
import { getSet, matchProblems, PROBLEM_SETS } from "./problem-set";
import type { SetId } from "./problem-set";
import type { ProblemItem } from "./problem-set";
import { readDone } from "./ProblemList";
import { ProblemRow, useOpenProblem } from "./ProblemSearch";
import { COMMANDS } from "./shortcut-list";
import type { CommandId } from "./shortcut-list";
import { useTheme } from "./useTheme";

// The first character picks the list: commands, the open problem's files, or problems without either. The palette opens with the commands one typed in.
const COMMAND_PREFIX = ">";
const FILE_PREFIX = "/";
const PROBLEM_ITEM = "problem:";
const FILE_ITEM = "file:";
const SEARCH_FILES_ITEM = "searchFiles";

// A title shows only while another section is shown too.
type PaletteSection = { title: string; items: PaletteItem[] };

type ShownSection = { title: string; items: { id: string; row: ReactNode }[] };

type PaletteListProps = {
  sections: PaletteSection[];
  files: FileEntry[] | null;
  problems: ProblemItem[];
  done: Record<string, boolean>;
  label: string;
  placeholder: string;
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

function CommandRow({ item, ranges }: { item: PaletteItem; ranges: MatchRange[] }) {
  const keyLabel = useKeyLabel();

  return (
    <>
      <span className="min-w-0 truncate">
        <Highlighted text={item.label} ranges={ranges} />
      </span>
      {item.shortcut ? (
        <kbd aria-hidden="true" className="ml-auto shrink-0 rounded border border-current/30 px-1.5 font-mono text-xs opacity-50">
          {keyLabel(item.shortcut)}
        </kbd>
      ) : null}
    </>
  );
}

function PaletteList({ sections, files, problems, done, label, placeholder, onPick }: PaletteListProps) {
  const idPrefix = useId();
  const [query, setQuery] = useState(COMMAND_PREFIX);
  const [active, setActive] = useState(0);

  // `empty` is shown when nothing matches. With no problem open there are no files to search, so nothing is said.
  function search(): { found: ShownSection[]; empty: string | null } {
    if (query.startsWith(COMMAND_PREFIX)) {
      const commandQuery = query.slice(COMMAND_PREFIX.length).trim();
      const found = sections.map((section) => ({
        title: section.title,
        items: section.items.flatMap((item) => {
          const ranges = matchLabel(commandQuery, item.label);
          return ranges ? [{ id: item.id, row: <CommandRow item={item} ranges={ranges} /> }] : [];
        }),
      }));
      return { found, empty: "No matching commands" };
    }
    if (query.startsWith(FILE_PREFIX)) {
      const items = matchFiles(query.slice(FILE_PREFIX.length), files ?? []).map(({ file, ranges }) => ({
        id: FILE_ITEM + file.id,
        row: (
          <span className="min-w-0 truncate">
            <Highlighted text={file.name} ranges={ranges} />
          </span>
        ),
      }));
      return { found: [{ title: "files", items }], empty: files ? "No files found" : null };
    }
    const items = matchProblems(problems, query).map((item) => ({
      id: PROBLEM_ITEM + item.slug,
      row: <ProblemRow item={item} done={Boolean(done[item.slug])} prefix="Problem: " />,
    }));
    return { found: [{ title: "problems", items }], empty: "No problems found" };
  }

  const { found, empty } = search();
  const shownSections = found.filter((section) => section.items.length > 0);
  const shown = shownSections.flatMap((section) => section.items);
  const optionId = (index: number) => `${idPrefix}-option-${index}`;

  useEffect(() => {
    document.getElementById(optionId(active))?.scrollIntoView({ block: "nearest" });
  });

  // The palette lists problems and files itself, so these commands change what is typed instead of closing it.
  function pick(id: string) {
    const nextQuery = { searchProblems: "", [SEARCH_FILES_ITEM]: FILE_PREFIX }[id];
    if (nextQuery !== undefined) {
      setQuery(nextQuery);
      setActive(0);
      return;
    }
    onPick(id);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const last = shown.length - 1;
    const move = { ArrowDown: active >= last ? 0 : active + 1, ArrowUp: active <= 0 ? last : active - 1 }[event.key];
    if (move !== undefined) {
      event.preventDefault();
      if (shown.length > 0) setActive(move);
    } else if (event.key === "Enter" && shown[active]) {
      event.preventDefault();
      pick(shown[active].id);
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
      {shown.length === 0 && empty ? <p className="border-t border-current/20 px-4 py-3 text-sm opacity-70">{empty}</p> : null}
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
                onClick={() => pick(item.id)}
                className={`flex cursor-pointer items-center gap-6 rounded px-3 py-1.5 ${index === active ? "bg-current/10" : "hover:bg-current/5"}`}
              >
                {item.row}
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

// "Change theme" is followed by one item per theme, which switches to it without the dialog.
function commandItems(currentSet: SetId, hasFiles: boolean): PaletteItem[] {
  return [
    ...availableCommands()
      .filter((id) => id !== "openPalette")
      .flatMap((id) => [
        { id, label: COMMANDS[id].label, shortcut: COMMANDS[id].docs[0]?.combo },
        ...(id === "changeTheme" ? themeRows() : []),
      ]),
    ...(hasFiles ? [{ id: SEARCH_FILES_ITEM, label: "Search files" }] : []),
    ...setRows(currentSet),
  ];
}

export function CommandPalette({ set, problems }: { set: SetId; problems: ProblemItem[] }) {
  const { setTheme } = useTheme();
  const openProblem = useOpenProblem(getSet(set));
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [sections, setSections] = useState<PaletteSection[]>([]);
  const [files, setFiles] = useState<FileEntry[] | null>(null);
  const [done, setDone] = useState<Record<string, boolean>>({});

  useCommand("openPalette", () => {
    const problemFiles = paletteFiles();
    const { recent, rest } = orderItems(commandItems(set, problemFiles !== null), readRecent());
    setSections([
      { title: "recently used", items: recent },
      { title: "other commands", items: rest },
    ]);
    setFiles(problemFiles);
    setDone(readDone(PROBLEM_SETS[set].doneCookie));
    setOpen((current) => !current);
  });

  function navigate(href: string) {
    startNavigation(href);
    router.push(href);
  }

  function run(id: string) {
    setOpen(false);
    if (id.startsWith(PROBLEM_ITEM)) {
      const problem = problems.find(({ slug }) => slug === id.slice(PROBLEM_ITEM.length));
      if (problem) openProblem(problem);
      return;
    }
    // Waits for the dialog to hand focus back, so the editor or a command that moves focus keeps it.
    if (id.startsWith(FILE_ITEM)) {
      setTimeout(() => openPaletteFile(id.slice(FILE_ITEM.length)));
      return;
    }
    rememberRecent(id);
    const kind = ROW_KINDS.find(({ prefix }) => id.startsWith(prefix));
    if (kind) {
      kind.run(id.slice(kind.prefix.length), { set, setTheme, navigate });
      return;
    }
    setTimeout(() => runCommand(id as CommandId));
  }

  return (
    <BlockingDialog allow="openPalette" open={open} onClose={() => setOpen(false)} className="relative z-40">
      <DialogBackdrop className="fixed inset-0 bg-black/10 backdrop-blur-sm" />
      <div className="fixed inset-x-0 top-[12vh] flex justify-center px-4">
        <DialogPanel className="flex max-h-[76vh] w-full max-w-xl flex-col rounded border border-current/30 bg-(--surface) shadow-2xl">
          <DialogTitle className="sr-only">Command palette</DialogTitle>
          <PaletteList sections={sections} files={files} problems={problems} done={done} label="Commands, files and problems" placeholder="search problems" onPick={run} />
        </DialogPanel>
      </div>
    </BlockingDialog>
  );
}
