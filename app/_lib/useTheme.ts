import { createStorageStore } from "./storage";
import { DEFAULT_THEME, findTheme, THEME_STORAGE_KEY } from "./themes";
import type { Theme } from "./themes";

const storage = createStorageStore();

// The storage event fires in other tabs only, so a theme saved in the workspace reaches an open preview tab live.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) storage.forget();
  });
}

export const readThemeId = () => findTheme(storage.read(THEME_STORAGE_KEY)).id;

export const subscribeTheme = (listener: () => void) => storage.subscribe(listener);

const setThemeId = (id: string) => storage.write(THEME_STORAGE_KEY, findTheme(id).id);

export function useTheme(): { theme: Theme; setTheme: (id: string) => void } {
  const id = storage.useValue(readThemeId, DEFAULT_THEME.id);
  return { theme: findTheme(id), setTheme: setThemeId };
}
