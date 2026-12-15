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
    <ul className="grid grid-cols-1 gap-2">
      {items.map(({ slug, name, number, tags }) => (
        <li key={slug} className="relative flex items-center gap-3 rounded-lg border border-current/20 px-3 py-2 hover:border-current">
          <input
            type="checkbox"
            checked={Boolean(done[slug])}
            onChange={() => toggle(slug)}
            aria-label={`Mark ${name} as complete`}
            className="relative z-10 size-4 shrink-0"
          />
          <NavLink href={problemPath(set, { slug })} className="flex min-w-0 flex-1 items-baseline gap-3 after:absolute after:inset-0">
            <span className={done[slug] ? "max-w-full flex-none font-medium line-through opacity-50" : "max-w-full flex-none font-medium"}>
              {number}. {name}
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
      <input type="checkbox" aria-label="Done" checked={Boolean(done[slug])} onChange={() => toggle(slug)} className="peer size-5 cursor-pointer appearance-none border-current/75 p-0" />
      <Check aria-hidden="true" strokeWidth={3} className="pointer-events-none absolute size-4 text-green-600 opacity-0 peer-checked:opacity-100" />
    </label>
  );
}

export function DoneCount({ total }: { total: number }) {
  const { done } = useDoneState();
  const count = Object.values(done).filter(Boolean).length;
  return (
    <p className="mb-8 mt-2 font-mono text-sm opacity-60">
      {count} / {total} complete
    </p>
  );
}
