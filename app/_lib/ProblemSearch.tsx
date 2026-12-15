"use client";

import { Combobox, ComboboxInput, ComboboxOption, ComboboxOptions } from "@headlessui/react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { memo, useState } from "react";
import type { Ref } from "react";
import { startNavigation } from "../navigation-state";
import { problemPath } from "./problem-set";
import type { ProblemItem } from "./problem-set";
import { useShortcutOf } from "./ShortcutHint";
import { useWorkspace } from "./WorkspaceContext";

type ProblemSearchProps = {
  items: ProblemItem[];
  done: Record<string, boolean>;
  inputRef?: Ref<HTMLInputElement>;
  autoFocus?: boolean;
  onPick?: () => void;
  variant?: "inline" | "overlay";
};

export const ProblemSearch = memo(function ProblemSearch({ items, done, inputRef, autoFocus, onPick, variant = "inline" }: ProblemSearchProps) {
  const router = useRouter();
  const set = useWorkspace((state) => state.problemSet);
  const shortcutOf = useShortcutOf();
  const [query, setQuery] = useState("");

  const needle = query.trim().toLowerCase();
  const matches = needle ? items.filter((item) => `${item.number} ${item.name} ${item.tags}`.toLowerCase().includes(needle)) : items;

  const list =
    matches.length === 0 ? (
      <div className="px-3 py-2 opacity-60">No problems found</div>
    ) : (
      matches.map((item) => (
        <ComboboxOption
          key={item.slug}
          value={item}
          className="flex cursor-pointer items-baseline gap-3 rounded px-3 py-1.5 data-focus:bg-current/10"
        >
          <span className={done[item.slug] ? "shrink-0 whitespace-nowrap font-medium line-through opacity-50" : "shrink-0 whitespace-nowrap font-medium"}>
            {item.number}. {item.name}
          </span>
          <span title={item.tags} className="ml-auto min-w-0 truncate font-mono text-xs opacity-50">{item.tags}</span>
        </ComboboxOption>
      ))
    );

  return (
    <Combobox<ProblemItem | null>
      value={null}
      onChange={(item) => {
        if (!item) return;
        const href = problemPath(set, item);
        startNavigation(href);
        router.push(href);
        onPick?.();
      }}
      onClose={() => setQuery("")}
      immediate
    >
      <div className={`relative min-w-0 ${variant === "inline" ? "flex-1" : ""}`}>
        <Search
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 opacity-50 ${variant === "overlay" ? "left-4 size-5" : "left-2.5 size-4"}`}
        />
        <ComboboxInput
          ref={inputRef}
          autoFocus={autoFocus}
          aria-label="Search problems"
          title={`Search problems (${shortcutOf("searchProblems")})`}
          placeholder="search problems"
          displayValue={() => ""}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (variant === "inline" && event.key === "Escape") event.currentTarget.blur();
          }}
          className={`peer w-full bg-transparent outline-none placeholder:opacity-60 ${variant === "overlay" ? "rounded-none border-0 py-3.5 pl-11 pr-4 text-base" : "rounded border border-current/30 py-1.5 pl-8 pr-8 text-sm hover:border-current focus:border-current"}`}
        />
        {variant === "inline" ? (
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-current/30 px-1.5 font-mono text-xs opacity-50 peer-focus:hidden"
          >
            /
          </kbd>
        ) : null}
      </div>
      {variant === "overlay" ? (
        <ComboboxOptions static className="max-h-72 overflow-auto border-t border-current/20 p-1 text-sm">
          {list}
        </ComboboxOptions>
      ) : (
        <ComboboxOptions
          anchor="top start"
          className="z-50 max-h-72 w-[max(24rem,var(--input-width))] max-w-[calc(100vw-2rem)] overflow-auto rounded-lg border border-current/20 bg-(--surface) p-1 text-sm shadow-lg [--anchor-gap:6px] empty:invisible"
        >
          {list}
        </ComboboxOptions>
      )}
    </Combobox>
  );
});
