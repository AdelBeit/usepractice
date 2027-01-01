"use client";

import { Combobox, ComboboxInput, ComboboxOption, ComboboxOptions } from "@headlessui/react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { memo, useState } from "react";
import type { Ref } from "react";
import { startNavigation } from "../navigation-state";
import { matchProblems, problemPath } from "./problem-set";
import type { ProblemItem, ProblemSet } from "./problem-set";
import { useShortcutOf } from "./ShortcutHint";
import { useWorkspace } from "./WorkspaceContext";

type ProblemSearchProps = {
  items: ProblemItem[];
  done: Record<string, boolean>;
  inputRef?: Ref<HTMLInputElement>;
  autoFocus?: boolean;
  onClose?: () => void;
  variant?: "inline" | "overlay";
};

export function useOpenProblem(set: ProblemSet) {
  const router = useRouter();
  return (item: ProblemItem) => {
    const href = problemPath(set, item);
    startNavigation(href);
    router.push(href);
  };
}

export function ProblemRow({ item, done, prefix = "" }: { item: ProblemItem; done: boolean; prefix?: string }) {
  return (
    <>
      <span className={done ? "shrink-0 whitespace-nowrap font-medium line-through opacity-50" : "shrink-0 whitespace-nowrap font-medium"}>
        {prefix}
        {item.number}. {item.name}
      </span>
      <span title={item.tags} className="ml-auto min-w-0 truncate font-mono text-xs opacity-50">
        {item.tags}
      </span>
    </>
  );
}

export const ProblemSearch = memo(function ProblemSearch({ items, done, inputRef, autoFocus, onClose, variant = "inline" }: ProblemSearchProps) {
  const set = useWorkspace((state) => state.problemSet);
  const openProblem = useOpenProblem(set);
  const shortcutOf = useShortcutOf();
  const [query, setQuery] = useState("");

  const matches = matchProblems(items, query);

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
          <ProblemRow item={item} done={Boolean(done[item.slug])} />
        </ComboboxOption>
      ))
    );

  return (
    <Combobox<ProblemItem | null>
      value={null}
      onChange={(item) => {
        if (!item) return;
        openProblem(item);
        onClose?.();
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
            if (event.key !== "Escape") return;
            if (variant === "inline") event.currentTarget.blur();
            // The list takes the first Escape for itself, so the dialog around it never hears it.
            onClose?.();
          }}
          className={`peer w-full bg-transparent outline-none placeholder:opacity-60 ${variant === "overlay" ? "rounded-none border-0 py-3.5 pl-11 pr-4 text-base" : "rounded border border-current/30 py-1.5 pl-8 pr-8 text-sm shadow-[inset_0_1px_5px_rgb(0_0_0/13%)] hover:border-current focus:border-current"}`}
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
