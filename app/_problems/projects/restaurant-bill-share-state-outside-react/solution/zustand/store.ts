// Zustand version. The store is a plain object with a hook on top, so there is no provider.
import { create } from "zustand";
import { loadStars, loadTheme, saveStars, saveTheme } from "../storage";
import type { Stars, Theme } from "../storage";

export type Toast = { id: number; message: string; theme: Theme };

type AppStore = {
   stars: Stars;
   theme: Theme;
   filterOpen: boolean;
   toasts: Toast[];
   hydrate: () => void;
   toggleStar: (id: string) => void;
   toggleTheme: () => void;
   toggleFilter: () => void;
   addToast: (id: number, message: string) => void;
   dismissToast: (id: number) => void;
};

export const useAppStore = create<AppStore>((set, get) => ({
   stars: {},
   theme: "light",
   filterOpen: false,
   toasts: [],

   // localStorage and cookies only exist in the browser, so call this after mount.
   hydrate: () => set({ stars: loadStars(), theme: loadTheme() }),

   toggleStar: (id) => {
      const stars = { ...get().stars };
      if (stars[id]) delete stars[id];
      else stars[id] = true;
      saveStars(stars);
      set({ stars });
   },

   toggleTheme: () => {
      const theme = get().theme === "dark" ? "light" : "dark";
      saveTheme(theme);
      set({ theme });
   },

   toggleFilter: () => set((state) => ({ filterOpen: !state.filterOpen })),

   addToast: (id, message) => set((state) => ({ toasts: [...state.toasts, { id, message, theme: state.theme }] })),

   dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));
