import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

export type Theme = "light" | "dark" | "system";

type ThemeContextValue = { theme: Theme; resolvedTheme: "light" | "dark"; setTheme: (theme: Theme) => void };

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

const isTheme = (value: string | null): value is Theme => value === "light" || value === "dark" || value === "system";

const storedThemeListeners = new Set<() => void>();

function subscribeToStoredTheme(onChange: () => void) {
   storedThemeListeners.add(onChange);
   return () => {
      storedThemeListeners.delete(onChange);
   };
}

function getStoredTheme(): Theme {
   const saved = localStorage.getItem(STORAGE_KEY);
   return isTheme(saved) ? saved : "system";
}

function setStoredTheme(theme: Theme) {
   localStorage.setItem(STORAGE_KEY, theme);
   storedThemeListeners.forEach((listener) => listener());
}

function subscribeToSystemTheme(onChange: () => void) {
   const query = window.matchMedia(DARK_QUERY);
   query.addEventListener("change", onChange);
   return () => query.removeEventListener("change", onChange);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
   const theme = useSyncExternalStore(subscribeToStoredTheme, getStoredTheme, (): Theme => "system");
   const systemTheme = useSyncExternalStore(
      subscribeToSystemTheme,
      (): "light" | "dark" => (window.matchMedia(DARK_QUERY).matches ? "dark" : "light"),
      (): "light" | "dark" => "light",
   );

   const resolvedTheme = theme === "system" ? systemTheme : theme;

   useEffect(() => {
      document.documentElement.dataset.theme = resolvedTheme;
   }, [resolvedTheme]);

   const value = useMemo(() => ({ theme, resolvedTheme, setTheme: setStoredTheme }), [theme, resolvedTheme]);

   return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
   const context = useContext(ThemeContext);
   if (!context) throw new Error("useTheme must be used inside ThemeProvider");
   return context;
}
