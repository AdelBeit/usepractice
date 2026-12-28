import { THEMES } from "./themes";

export type PaletteItem = { id: string; label: string; shortcut?: string };

export const THEME_ITEM = "theme:";

export const themeRows = (): PaletteItem[] => THEMES.map((theme) => ({ id: THEME_ITEM + theme.id, label: `Change theme: ${theme.name}` }));
