import { createStore } from "zustand/vanilla";
import type { StoreApi } from "zustand/vanilla";
import { ENTRY_ID } from "./files";
import { createStorageStore } from "./storage";

// The tabs a problem had open, saved so coming back reopens them. Solution tabs are left out: the solution starts hidden.
export type TabLayout = { closedIds: string[]; resultOpen: boolean; activeId: string; view: "editor" | "result" };

export const DEFAULT_LAYOUT: TabLayout = { closedIds: [], resultOpen: true, activeId: ENTRY_ID, view: "editor" };

const layoutKey = (problem: string) => `${problem}:tabs`;
const stores = new Map<string, StoreApi<TabLayout>>();
const storage = createStorageStore();

// Each field falls back on its own, so one bad field does not lose the rest.
export function parseLayout(raw: string | null): TabLayout {
  let stored: unknown = null;
  try {
    if (raw !== null) stored = JSON.parse(raw);
  } catch {}
  if (typeof stored !== "object" || stored === null) return DEFAULT_LAYOUT;

  const { closedIds, resultOpen, activeId, view } = stored as Partial<Record<keyof TabLayout, unknown>>;
  const result = typeof resultOpen === "boolean" ? resultOpen : DEFAULT_LAYOUT.resultOpen;
  return {
    closedIds: Array.isArray(closedIds) ? closedIds.filter((id): id is string => typeof id === "string") : DEFAULT_LAYOUT.closedIds,
    resultOpen: result,
    activeId: typeof activeId === "string" ? activeId : DEFAULT_LAYOUT.activeId,
    view: view === "result" && result ? "result" : "editor",
  };
}

// One store per problem, filled from storage once, so the layout also holds when localStorage is blocked.
export function layoutStore(problem: string) {
  let store = stores.get(problem);
  if (!store) {
    // The initial state stays the default, which is what React renders with on the server and while hydrating.
    store = createStore<TabLayout>()(() => DEFAULT_LAYOUT);
    if (typeof window !== "undefined") store.setState(parseLayout(storage.read(layoutKey(problem))), true);
    stores.set(problem, store);
  }
  return store;
}

export const readLayout = (problem: string) => layoutStore(problem).getState();

export function updateLayout(problem: string, change: Partial<TabLayout>) {
  const current = readLayout(problem);
  if ((Object.keys(change) as (keyof TabLayout)[]).every((key) => current[key] === change[key])) return;
  const next = { ...current, ...change };
  storage.write(layoutKey(problem), JSON.stringify(next));
  layoutStore(problem).setState(next);
}

export function resetLayout(problem: string) {
  storage.remove(layoutKey(problem));
  layoutStore(problem).setState(DEFAULT_LAYOUT, true);
}
