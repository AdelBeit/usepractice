"use client";

import { Check } from "lucide-react";
import { createContext, useContext, useLayoutEffect, useState } from "react";
import type { ReactNode } from "react";
import { useStore } from "zustand";
import { createStore } from "zustand/vanilla";
import { NavLink } from "../NavLink";
import { parseSlugSet, readCookie, serializeSlugSet, writeCookie } from "./prefs";
import { problemPath } from "./problem-set";
import type { ProblemItem, ProblemSet } from "./problem-set";

type DoneState = { done: Record<string, boolean>; setDone: (slug: string, value: boolean) => void; toggle: (slug: string) => void };

// Told after any provider writes its cookie, so the list and the problem pages agree even though the router keeps both alive.
const cookieWrites = createStore(() => ({}));

export const readDone = (cookie: string) => parseSlugSet(readCookie(cookie));

// The cookie is the source of truth. The initial state is what the server rendered, which hydration has to match.
function createDoneStore(cookie: string, initialDone: Record<string, boolean>) {
  const store = createStore<DoneState>()((_, get) => {
    function setDone(slug: string, value: boolean) {
      writeCookie(cookie, serializeSlugSet({ ...readDone(cookie), [slug]: value }));
      cookieWrites.setState({});
    }
    return { done: initialDone, setDone, toggle: (slug) => setDone(slug, !get().done[slug]) };
  });
  if (typeof document !== "undefined") store.setState({ done: readDone(cookie) });
  return store;
}

const DoneContext = createContext<ReturnType<typeof createDoneStore> | null>(null);

export function useDoneState(): DoneState {
  const store = useContext(DoneContext);
  if (!store) throw new Error("useDoneState must be used inside DoneProvider");
  return useStore(store);
}

type DoneProviderProps = { cookie: string; initialDone: Record<string, boolean>; children: ReactNode };

export function DoneProvider({ cookie, initialDone, children }: DoneProviderProps) {
  const [store] = useState(() => createDoneStore(cookie, initialDone));

  // A page the router keeps alive has no effects while hidden, so it reads the cookie again when shown.
  useLayoutEffect(() => {
    const sync = () => store.setState({ done: readDone(cookie) });
    sync();
    return cookieWrites.subscribe(sync);
  }, [store, cookie]);

  return <DoneContext.Provider value={store}>{children}</DoneContext.Provider>;
}

export function ProblemList({ set, items }: { set: ProblemSet; items: ProblemItem[] }) {
  const { done, toggle } = useDoneState();

  return (
    <ul className="divide-y divide-current/20 rounded-lg border border-current/20 shadow-[inset_0_0_6px_rgb(0_0_0/14%)]">
      {items.map(({ slug, name, number, tags }) => (
        <li key={slug} className="relative isolate flex items-center gap-3 px-3 py-2 first:rounded-t-[inherit] last:rounded-b-[inherit] before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-current/5 before:opacity-0 hover:before:opacity-100 has-[a:focus-visible]:before:opacity-100 motion-safe:before:scale-[0.992] motion-safe:before:transition-[opacity,scale] motion-safe:before:duration-150 motion-safe:hover:before:scale-100">
          <label className="relative z-10 -m-2 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded has-[:focus-visible]:bg-current/10">
            <input
              type="checkbox"
              checked={Boolean(done[slug])}
              onChange={() => toggle(slug)}
              aria-label={`Mark ${name} as complete`}
              className="peer size-4 cursor-pointer appearance-none border-current/75 bg-(--background) p-0 checked:border-(--accent) focus:outline-hidden focus-visible:border-current"
            />
            <Check aria-hidden="true" strokeWidth={3} className="pointer-events-none absolute size-3 text-(--accent) opacity-0 peer-checked:opacity-100" />
          </label>
          <NavLink href={problemPath(set, { slug })} className="flex min-w-0 flex-1 items-baseline gap-3 focus-visible:outline-hidden after:absolute after:inset-0 focus-visible:after:border-l-2 focus-visible:after:border-current/75">
            <span className="practice-number w-9 shrink-0 text-xs tracking-widest opacity-70">{String(number).padStart(3, "0")}</span>
            <span className={`practice-title min-w-0 truncate text-lg font-semibold${done[slug] ? " line-through opacity-60" : ""}`}>
              {name}
            </span>
            {/* Above the link's overlay, so hovering shows the tooltip. */}
            <span title={tags} className="relative z-10 min-w-0 flex-1 truncate text-right text-sm opacity-60">
              {tags}
            </span>
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

export function DoneCheckbox({ slug }: { slug: string }) {
  const { done, toggle } = useDoneState();

  return (
    <label title={done[slug] ? "Mark as not done" : "Mark as done"} className="relative -m-1.5 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded hover:bg-current/10">
      <input type="checkbox" aria-label="Done" checked={Boolean(done[slug])} onChange={() => toggle(slug)} className="peer size-5 cursor-pointer appearance-none border-current/75 bg-(--background) p-0 checked:border-(--accent)" />
      <Check aria-hidden="true" strokeWidth={3} className="pointer-events-none absolute size-4 text-(--accent) opacity-0 peer-checked:opacity-100" />
    </label>
  );
}

export function DoneCount({ items }: { items: ProblemItem[] }) {
  const { done } = useDoneState();
  const count = items.filter(({ slug }) => done[slug]).length;
  return (
    <span className="practice-number text-xs tabular-nums">
      {count} / {items.length}<span className="sr-only"> complete</span>
    </span>
  );
}
