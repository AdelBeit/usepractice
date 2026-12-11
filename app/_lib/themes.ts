// Palettes adopted from popular VS Code themes.

export type ThemeColors = {
  background: string;
  foreground: string;
  surface: string;
  accent: string;
  selection: string;
  error: string;
  comment: string;
  keyword: string;
  string: string;
  number: string;
  function: string;
  type: string;
  property: string;
  attribute: string;
  tag: string;
  constant: string;
};

export type Theme = { id: string; name: string; mode: "light" | "dark"; colors: ThemeColors };

export const THEMES: Theme[] = [
  {
    id: "github-light",
    name: "GitHub Light",
    mode: "light",
    colors: {
      background: "#ffffff",
      foreground: "#1f2328",
      surface: "#f6f8fa",
      accent: "#0969da",
      selection: "#b6e3ff",
      error: "#cf222e",
      comment: "#59636e",
      keyword: "#cf222e",
      string: "#0a3069",
      number: "#0550ae",
      function: "#8250df",
      type: "#953800",
      property: "#0550ae",
      attribute: "#0550ae",
      tag: "#116329",
      constant: "#0550ae",
    },
  },
  {
    id: "github-dark",
    name: "GitHub Dark",
    mode: "dark",
    colors: {
      background: "#0d1117",
      foreground: "#e6edf3",
      surface: "#161b22",
      accent: "#2f81f7",
      selection: "#1f3a5f",
      error: "#ff7b72",
      comment: "#8b949e",
      keyword: "#ff7b72",
      string: "#a5d6ff",
      number: "#79c0ff",
      function: "#d2a8ff",
      type: "#ffa657",
      property: "#79c0ff",
      attribute: "#79c0ff",
      tag: "#7ee787",
      constant: "#79c0ff",
    },
  },
  {
    id: "one-dark-pro",
    name: "One Dark Pro",
    mode: "dark",
    colors: {
      background: "#282c34",
      foreground: "#abb2bf",
      surface: "#21252b",
      accent: "#528bff",
      selection: "#3e4451",
      error: "#e06c75",
      comment: "#7f848e",
      keyword: "#c678dd",
      string: "#98c379",
      number: "#d19a66",
      function: "#61afef",
      type: "#e5c07b",
      property: "#e06c75",
      attribute: "#d19a66",
      tag: "#e06c75",
      constant: "#d19a66",
    },
  },
  {
    id: "dracula",
    name: "Dracula",
    mode: "dark",
    colors: {
      background: "#282a36",
      foreground: "#f8f8f2",
      surface: "#21222c",
      accent: "#bd93f9",
      selection: "#44475a",
      error: "#ff5555",
      comment: "#6272a4",
      keyword: "#ff79c6",
      string: "#f1fa8c",
      number: "#bd93f9",
      function: "#50fa7b",
      type: "#8be9fd",
      property: "#f8f8f2",
      attribute: "#50fa7b",
      tag: "#ff79c6",
      constant: "#bd93f9",
    },
  },
  {
    id: "tokyo-night",
    name: "Tokyo Night",
    mode: "dark",
    colors: {
      background: "#1a1b26",
      foreground: "#a9b1d6",
      surface: "#16161e",
      accent: "#7aa2f7",
      selection: "#33467c",
      error: "#f7768e",
      comment: "#565f89",
      keyword: "#bb9af7",
      string: "#9ece6a",
      number: "#ff9e64",
      function: "#7aa2f7",
      type: "#2ac3de",
      property: "#73daca",
      attribute: "#bb9af7",
      tag: "#f7768e",
      constant: "#ff9e64",
    },
  },
  {
    id: "solarized-light",
    name: "Solarized Light",
    mode: "light",
    colors: {
      background: "#fdf6e3",
      foreground: "#586e75",
      surface: "#eee8d5",
      accent: "#268bd2",
      selection: "#d9d2bc",
      error: "#dc322f",
      comment: "#93a1a1",
      keyword: "#859900",
      string: "#2aa198",
      number: "#d33682",
      function: "#268bd2",
      type: "#b58900",
      property: "#268bd2",
      attribute: "#b58900",
      tag: "#268bd2",
      constant: "#cb4b16",
    },
  },
];

export const DEFAULT_THEME = THEMES[0];

export const THEME_STORAGE_KEY = "interview-practice-theme";

export function findTheme(id: string | null | undefined): Theme {
  return THEMES.find((theme) => theme.id === id) ?? DEFAULT_THEME;
}

const PAGE_TOKENS = ["background", "foreground", "surface", "accent", "selection", "error"] as const;

function declarations({ colors }: Theme) {
  return (Object.keys(colors) as (keyof ThemeColors)[])
    .map((key) => `--${(PAGE_TOKENS as readonly string[]).includes(key) ? "" : "syn-"}${key}:${colors[key]}`)
    .join(";");
}

// Named `data-interview-practice-theme` so editor code that sets `data-theme` cannot override it. The default theme also covers a page where it is not set yet.
// `data-interview-practice-theme-sample` paints one element in a theme and leaves the page alone, for the theme dialog.
export function themeCss() {
  return THEMES.map((theme) => {
    const selector = `html[data-interview-practice-theme="${theme.id}"],[data-interview-practice-theme-sample="${theme.id}"]${theme === DEFAULT_THEME ? ",html:not([data-interview-practice-theme])" : ""}`;
    return `${selector}{color-scheme:${theme.mode};${declarations(theme)}}`;
  }).join("\n");
}

type ThemeScope = { prefixes: string[]; paths: string[] };

// Runs before paint, so a saved theme never flashes the default one.
export function themeBootScript({ prefixes, paths }: ThemeScope) {
  return `var p=location.pathname;if(${JSON.stringify(prefixes)}.some(function(x){return p.indexOf(x)===0})||${JSON.stringify(paths)}.indexOf(p)>-1){try{var t=localStorage.getItem(${JSON.stringify(
    THEME_STORAGE_KEY,
  )});var ids=${JSON.stringify(THEMES.map((theme) => theme.id))};document.documentElement.dataset.interviewPracticeTheme=ids.indexOf(t)>-1?t:${JSON.stringify(
    DEFAULT_THEME.id,
  )}}catch(e){document.documentElement.dataset.interviewPracticeTheme=${JSON.stringify(DEFAULT_THEME.id)}}}`;
}
