import { getSet, isSetId, listPath, PROBLEM_SETS, SET_IDS } from "./problem-set";
import type { SetId } from "./problem-set";
import { THEMES } from "./themes";

export type PaletteItem = { id: string; label: string; shortcut?: string };

const THEME_ITEM = "theme:";
const SET_ITEM = "set:";

type RowContext = { set: SetId; setTheme: (id: string) => void; navigate: (href: string) => void };

type RowKind = { prefix: string; run: (value: string, context: RowContext) => void };

export const ROW_KINDS: RowKind[] = [
  { prefix: THEME_ITEM, run: (value, { setTheme }) => setTheme(value) },
  {
    prefix: SET_ITEM,
    run: (value, { set, navigate }) => {
      if (isSetId(value) && value !== set) navigate(listPath(getSet(value)));
    },
  },
];

export const themeRows = (): PaletteItem[] => THEMES.map((theme) => ({ id: THEME_ITEM + theme.id, label: `Change theme: ${theme.name}` }));

export const setRows = (currentSet: SetId): PaletteItem[] =>
  SET_IDS.filter((id) => id !== currentSet).map((id) => ({ id: SET_ITEM + id, label: `Change set: ${PROBLEM_SETS[id].title}` }));
