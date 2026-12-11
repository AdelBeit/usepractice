"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useStore } from "zustand";
import { createStore } from "zustand/vanilla";
import { filesPanelCookie, HIDDEN_COOKIE, parseSlugSet, readCookie, serializeSlugSet, writeCookie } from "./prefs";
import { problemKey } from "./problem-set";
import type { ProblemSet, SetId } from "./problem-set";
import { readLayout, updateLayout } from "./tab-layout";

export type View = "editor" | "result" | "solution";
export type SidePanel = "readme" | "files";

type WorkspaceState = {
  problemSet: ProblemSet;
  hidden: boolean;
  panel: SidePanel;
  view: View;
  solutionShown: boolean;
  // Open solution tabs, in the order they were opened, and the one the "solution" view shows.
  solutionTabs: string[];
  solutionId: string | null;
  // Shows `panel` in the sidebar, or hides the sidebar when `panel` is already showing.
  togglePanel: (panel: SidePanel) => void;
  showPanel: (panel: SidePanel) => void;
  selectView: (next: View) => void;
  // Also shows the Files panel, where the solution folder appears.
  showSolution: () => void;
  // `fallback` is the view to show if a solution tab was showing.
  hideSolution: (fallback: View) => void;
  openSolution: (id: string) => void;
  closeSolution: (id: string) => void;
};

const SOLUTION_HIDDEN = { solutionShown: false, solutionTabs: [], solutionId: null } satisfies Partial<WorkspaceState>;

function rememberPanel(set: SetId, slug: string, panel: SidePanel) {
  const cookie = filesPanelCookie(set);
  writeCookie(cookie, serializeSlugSet({ ...parseSlugSet(readCookie(cookie)), [slug]: panel === "files" }));
}

// `rememberSlug` is set for problems whose panel and tabs are saved between visits.
function createWorkspaceStore(initial: Pick<WorkspaceState, "problemSet" | "hidden" | "view" | "panel">, rememberSlug?: string) {
  return createStore<WorkspaceState>()((set, get) => {
    function setSidebar(hidden: boolean, panel: SidePanel) {
      set({ hidden, panel });
      writeCookie(HIDDEN_COOKIE, hidden ? "1" : "0");
      if (rememberSlug) rememberPanel(initial.problemSet.id, rememberSlug, panel);
    }

    return {
      ...initial,
      ...SOLUTION_HIDDEN,
      togglePanel: (panel) => {
        const current = get();
        setSidebar(!current.hidden && current.panel === panel, panel);
      },
      showPanel: (panel) => setSidebar(false, panel),
      selectView: (view) => set({ view }),
      showSolution: () => {
        setSidebar(false, "files");
        set({ solutionShown: true });
      },
      hideSolution: (fallback) => set((state) => ({ ...SOLUTION_HIDDEN, view: state.view === "solution" ? fallback : state.view })),
      openSolution: (id) => set((state) => ({ solutionTabs: state.solutionTabs.includes(id) ? state.solutionTabs : [...state.solutionTabs, id], solutionId: id, view: "solution" })),
      closeSolution: (id) =>
        set((state) => ({ solutionTabs: state.solutionTabs.filter((open) => open !== id), solutionId: state.solutionId === id ? null : state.solutionId })),
    };
  });
}

function rememberView(store: ReturnType<typeof createWorkspaceStore>, problem: string) {
  store.setState({ view: readLayout(problem).view });
  return store.subscribe(({ view }) => {
    if (view !== "solution") updateLayout(problem, { view });
  });
}

const WorkspaceContext = createContext<ReturnType<typeof createWorkspaceStore> | null>(null);

export function useWorkspace<T>(selector: (state: WorkspaceState) => T): T {
  const store = useContext(WorkspaceContext);
  if (!store) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return useStore(store, selector);
}

type WorkspaceProviderProps = {
  problemSet: ProblemSet;
  initialHidden: boolean;
  initialView: View;
  initialPanel: SidePanel;
  rememberSlug?: string;
  children: ReactNode;
};

export function WorkspaceProvider({ problemSet, initialHidden, initialView, initialPanel, rememberSlug, children }: WorkspaceProviderProps) {
  const [store] = useState(() => createWorkspaceStore({ problemSet, hidden: initialHidden, view: initialView, panel: initialPanel }, rememberSlug));

  // The saved tab is restored after hydration, since the server cannot read it.
  // The router keeps left pages alive, so going back needs the tab reset. The solution is hidden again too, so it never shows on arrival.
  useEffect(() => {
    const unsubscribe = rememberSlug ? rememberView(store, problemKey(problemSet.id, rememberSlug)) : undefined;
    return () => {
      unsubscribe?.();
      store.setState({ ...SOLUTION_HIDDEN, view: initialView });
    };
  }, [store, initialView, rememberSlug, problemSet.id]);

  return <WorkspaceContext.Provider value={store}>{children}</WorkspaceContext.Provider>;
}
