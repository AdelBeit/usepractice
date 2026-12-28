import { PROBLEM_SETS, SET_IDS } from "./problem-set";
import type { SetId } from "./problem-set";
import { THEMES } from "./themes";

export type PaletteItem = { id: string; label: string; shortcut?: string };

export const THEME_ITEM = "theme:";
export const SET_ITEM = "set:";

export const themeRows = (): PaletteItem[] => THEMES.map((theme) => ({ id: THEME_ITEM + theme.id, label: `Change theme: ${theme.name}` }));

export const setRows = (currentSet: SetId): PaletteItem[] =>
  SET_IDS.filter((id) => id !== currentSet).map((id) => ({ id: SET_ITEM + id, label: `Change set: ${PROBLEM_SETS[id].title}` }));
