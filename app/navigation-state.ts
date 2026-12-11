import { create } from "zustand";

const GIVE_UP_MS = 15000;

const useNavigationStore = create(() => ({ pending: false }));

let giveUp: ReturnType<typeof setTimeout> | undefined;

export function startNavigation(href?: string) {
  if (href && new URL(href, window.location.href).pathname === window.location.pathname) return;
  useNavigationStore.setState({ pending: true });
  clearTimeout(giveUp);
  giveUp = setTimeout(endNavigation, GIVE_UP_MS);
}

export function endNavigation() {
  clearTimeout(giveUp);
  useNavigationStore.setState({ pending: false });
}

export function useNavigationPending() {
  return useNavigationStore((state) => state.pending);
}
