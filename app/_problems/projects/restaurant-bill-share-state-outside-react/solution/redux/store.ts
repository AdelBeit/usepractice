// Redux version. Every change is an action, and components reach the store through a provider.
import { configureStore, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { saveStars, saveTheme } from "../storage";
import type { Stars, Theme } from "../storage";

export type Toast = { id: number; message: string; theme: Theme };

type AppState = {
   stars: Stars;
   theme: Theme;
   filterOpen: boolean;
   toasts: Toast[];
};

const initialState: AppState = { stars: {}, theme: "light", filterOpen: false, toasts: [] };

// Reducers can't touch localStorage or cookies, so loading happens before the action and saving after it.
const app = createSlice({
   name: "app",
   initialState,
   reducers: {
      hydrate: (state, action: PayloadAction<{ stars: Stars; theme: Theme }>) => {
         state.stars = action.payload.stars;
         state.theme = action.payload.theme;
      },
      toggleStar: (state, { payload: id }: PayloadAction<string>) => {
         if (state.stars[id]) delete state.stars[id];
         else state.stars[id] = true;
      },
      toggleTheme: (state) => {
         state.theme = state.theme === "dark" ? "light" : "dark";
      },
      toggleFilter: (state) => {
         state.filterOpen = !state.filterOpen;
      },
      addToast: (state, action: PayloadAction<{ id: number; message: string }>) => {
         state.toasts.push({ ...action.payload, theme: state.theme });
      },
      dismissToast: (state, { payload: id }: PayloadAction<number>) => {
         state.toasts = state.toasts.filter((toast) => toast.id !== id);
      },
   },
});

export const { hydrate, toggleStar, toggleTheme, toggleFilter, addToast, dismissToast } = app.actions;

export const store = configureStore({ reducer: app.reducer });

let previous = store.getState();
store.subscribe(() => {
   const current = store.getState();
   if (current.stars !== previous.stars) saveStars(current.stars);
   if (current.theme !== previous.theme) saveTheme(current.theme);
   previous = current;
});

export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector = useSelector.withTypes<AppState>();
