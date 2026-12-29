import { PROBLEM_SETS, SET_IDS } from "./problem-set";
import type { SetId } from "./problem-set";
import { THEMES } from "./themes";

export type PaletteItem = { id: string; label: string; shortcut?: string };

const THEME_ITEM = "theme:";
export const SET_ITEM = "set:";

export type RowContext = { setTheme: (id: string) => void };

type RowKind = { prefix: string; run: (value: string, context: RowContext) => void };

export const ROW_KINDS: RowKind[] = [{ prefix: THEME_ITEM, run: (value, { setTheme }) => setTheme(value) }];

export const themeRows = (): PaletteItem[] => THEMES.map((theme) => ({ id: THEME_ITEM + theme.id, label: `Change theme: ${theme.name}` }));

export const setRows = (currentSet: SetId): PaletteItem[] =>
  SET_IDS.filter((id) => id !== currentSet).map((id) => ({ id: SET_ITEM + id, label: `Change set: ${PROBLEM_SETS[id].title}` }));
