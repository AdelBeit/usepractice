import { isAltShiftShortcut, isAltShortcut, isHelpShortcut, isModShiftShortcut, isModShortcut, isPlainKey, isTypingTarget } from "./shortcut-utils";

export type ShortcutDoc = { combo: string; description: string };

// `label` names the command in the command palette. `editorOnly` hides its help rows on pages without a code editor (drills).
type Command = { label: string; where: string; match: (event: KeyboardEvent) => boolean; docs: ShortcutDoc[]; editorOnly?: boolean };

export const COMMANDS = {
  openPalette: {
    label: "Command palette",
    where: "every page",
    // Ctrl+K is skipped when the editor already used it (Ctrl+K deletes to the line end on a Mac).
    match: (event) => isModShiftShortcut(event, "KeyP") || (isModShortcut(event, "k") && !event.defaultPrevented),
    docs: [
      { combo: "Ctrl/Cmd+Shift+P", description: "Open the command palette" },
      { combo: "Ctrl/Cmd+K", description: "Open the command palette (in the editor on a Mac, use Cmd+K)" },
    ],
  },
  toggleHelp: {
    label: "Show keyboard shortcuts",
    where: "every page",
    match: isHelpShortcut,
    docs: [
      { combo: "Alt/Option+Shift+/", description: "Show this list" },
      { combo: "Shift+/", description: "Show this list (when not typing)" },
    ],
  },
  saveCode: {
    label: "Format and save",
    where: "problem page",
    editorOnly: true,
    match: (event) => isModShortcut(event, "s"),
    docs: [{ combo: "Ctrl/Cmd+S", description: "Format the code and save" }],
  },
  formatCode: {
    label: "Format code",
    where: "problem page",
    editorOnly: true,
    match: (event) => isAltShiftShortcut(event, "KeyF"),
    docs: [{ combo: "Alt/Option+Shift+F", description: "Format the code" }],
  },
  restartTypeChecker: {
    label: "TypeScript: Restart type checker",
    where: "problem page",
    editorOnly: true,
    match: () => false,
    docs: [],
  },
  previousTab: {
    label: "Previous tab",
    where: "problem page",
    match: (event) => isModShortcut(event, "["),
    docs: [{ combo: "Ctrl/Cmd+[", description: "Previous tab" }],
  },
  nextTab: {
    label: "Next tab",
    where: "problem page",
    match: (event) => isModShortcut(event, "]"),
    docs: [{ combo: "Ctrl/Cmd+]", description: "Next tab" }],
  },
  toggleWrap: {
    label: "Toggle word wrap",
    where: "problem page",
    editorOnly: true,
    match: (event) => isAltShortcut(event, "KeyZ"),
    docs: [{ combo: "Alt/Option+Z", description: "Toggle word wrap" }],
  },
  changeTheme: {
    label: "Change theme",
    where: "problem page and problem list",
    match: () => false,
    docs: [],
  },
  copySolution: {
    label: "Copy the solution",
    where: "solution file tab",
    editorOnly: true,
    match: (event) => isModShortcut(event, "a") && !isTypingTarget(event.target),
    docs: [{ combo: "Ctrl/Cmd+A", description: "Copy the solution (solution file tab, when its editor is not focused)" }],
  },
  searchProblems: {
    label: "Search problems",
    where: "problem page",
    match: (event) => isPlainKey(event, "/"),
    docs: [{ combo: "/", description: "Search problems" }],
  },
  openEditor: {
    label: "Open the editor",
    where: "problem page",
    editorOnly: true,
    match: (event) => isPlainKey(event, "e"),
    docs: [{ combo: "E", description: "Open the editor and focus it (reopens the file tab if it was closed)" }],
  },
  openResult: {
    label: "Open the result",
    where: "problem page",
    match: (event) => isPlainKey(event, "r"),
    docs: [{ combo: "R", description: "Open the result (reopens the tab if it was closed)" }],
  },
  toggleProblem: {
    label: "Show or hide the README",
    where: "problem page",
    match: (event) => isPlainKey(event, "q"),
    docs: [{ combo: "Q", description: "Show or hide the README" }],
  },
  markDone: {
    label: "Problem: Mark as done",
    where: "problem page, when the problem is not done",
    match: () => false,
    docs: [],
  },
  markNotDone: {
    label: "Problem: Mark as not done",
    where: "problem page, when the problem is done",
    match: () => false,
    docs: [],
  },
  showFiles: {
    label: "Show the Files panel",
    where: "component problem page",
    editorOnly: true,
    match: (event) => isModShiftShortcut(event, "KeyX"),
    docs: [{ combo: "Ctrl/Cmd+Shift+X", description: "Show the Files panel and focus the file list" }],
  },
} satisfies Record<string, Command>;

export type CommandId = keyof typeof COMMANDS;

// Handled by the focused element, not the command registry.
export const ELEMENT_KEYS: { keys: string[]; where: string; docs: ShortcutDoc[]; editorOnly?: boolean }[] = [
  {
    keys: ["Escape"],
    where: "code editor and problem search",
    docs: [{ combo: "Esc", description: "Leave the editor or the problem search, so the single-key shortcuts work" }],
  },
  { keys: ["Mod-[", "Mod-]"], where: "code editor, which ignores them so they switch tabs", docs: [] },
  {
    keys: ["ArrowLeft", "ArrowRight", "Home", "End"],
    where: "tab bar",
    docs: [{ combo: "Left/Right, Home, End", description: "Move between tabs (when a tab has focus)" }],
  },
  { keys: ["Delete"], where: "tab bar", docs: [{ combo: "Delete", description: "Close the focused tab" }] },
  {
    keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", "F2", "ContextMenu", "Shift-F10"],
    where: "file list",
    editorOnly: true,
    docs: [
      { combo: "Up/Down, Left/Right", description: "Move between files and collapse or expand folders (when the file list has focus)" },
      { combo: "F2", description: "Rename the focused file or folder" },
      { combo: "Shift+F10 or Menu key", description: "Open the file menu for the focused file" },
    ],
  },
  {
    keys: ["ArrowUp", "ArrowDown", "Enter"],
    where: "command palette",
    docs: [{ combo: "Up/Down, Enter (command palette)", description: "Move through the commands and run the highlighted one" }],
  },
  {
    keys: ["ArrowUp", "ArrowDown", "Home", "End", "Enter", "Escape"],
    where: "theme dialog",
    docs: [{ combo: "Up/Down, Home, End, then Enter or Esc (theme dialog)", description: "Choose a theme, then close the dialog to apply it" }],
  },
  {
    keys: ["p", "t", "k"],
    where: "settings menu",
    docs: [{ combo: "P, T or K (settings menu)", description: "Command palette, change theme or keyboard shortcuts, while the settings menu is open" }],
  },
  {
    keys: ["n", "f", "r", "d"],
    where: "file menu",
    editorOnly: true,
    docs: [{ combo: "N, F, R or D (file menu)", description: "New file, new folder, rename or delete, while the file menu is open" }],
  },
];

const HELP_ENTRIES: { docs: ShortcutDoc[]; editorOnly?: boolean }[] = [...Object.values(COMMANDS), ...ELEMENT_KEYS];

export function helpDocs(hasEditor: boolean): ShortcutDoc[] {
  return HELP_ENTRIES.filter(({ editorOnly }) => hasEditor || !editorOnly).flatMap(({ docs }) => docs);
}

// CodeMirror's own bindings, written out because they carry no labels.
export const EDITOR_SHORTCUTS: { common: ShortcutDoc[]; more: ShortcutDoc[] } = {
  common: [
    { combo: "Tab / Shift+Tab", description: "Indent or outdent" },
    { combo: "Ctrl/Cmd+/", description: "Comment or uncomment the line" },
    { combo: "Alt/Option+Up/Down", description: "Move the line" },
    { combo: "Shift+Alt/Option+Up/Down", description: "Copy the line" },
    { combo: "Ctrl/Cmd+Shift+K", description: "Delete the line" },
    { combo: "Ctrl/Cmd+D", description: "Select the next occurrence" },
    { combo: "Ctrl/Cmd+F", description: "Find and replace" },
    { combo: "Ctrl/Cmd+Z", description: "Undo" },
    { combo: "Ctrl+Y (Mac: Cmd+Shift+Z)", description: "Redo" },
    { combo: "Ctrl+Space", description: "Show completions" },
  ],
  more: [
    { combo: "Ctrl/Cmd+Shift+L", description: "Select every occurrence" },
    { combo: "Ctrl/Cmd+Alt/Option+Up/Down", description: "Add a cursor above or below" },
    { combo: "Alt+L (Mac: Ctrl+L)", description: "Select the line" },
    { combo: "Ctrl/Cmd+I", description: "Grow the selection to the enclosing syntax" },
    { combo: "Ctrl+Left/Right (Mac: Option)", description: "Move by word, stopping at each punctuation mark" },
    { combo: "Alt+Left/Right (Mac: Ctrl)", description: "Move by syntax" },
    { combo: "Ctrl/Cmd+Enter", description: "Insert a blank line below" },
    { combo: "Alt/Option+Shift+A", description: "Block comment" },
    { combo: "Ctrl/Cmd+Alt/Option+\\", description: "Re-indent the selection" },
    { combo: "Ctrl/Cmd+Shift+\\", description: "Jump to the matching bracket" },
    { combo: "Ctrl+Shift+[ / ] (Mac: Cmd+Option)", description: "Fold or unfold" },
    { combo: "Ctrl+Alt+[ / ]", description: "Fold or unfold everything" },
    { combo: "Ctrl/Cmd+G or F3", description: "Next match (add Shift for previous)" },
    { combo: "Ctrl/Cmd+Alt/Option+G", description: "Go to a line" },
    { combo: "Ctrl/Cmd+U", description: "Undo the last selection change" },
    { combo: "Ctrl/Cmd+Shift+M", description: "Open the problems panel" },
    { combo: "F8", description: "Jump to the next problem" },
    { combo: "Ctrl+M (Mac: Shift+Option+M)", description: "Switch Tab between indenting and moving focus" },
  ],
};
