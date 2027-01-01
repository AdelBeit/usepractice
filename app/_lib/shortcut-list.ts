import { isTypingTarget, shortcut } from "./shortcut-utils";

export type ShortcutDoc = { combo: string; description: string };

function command(label: string, shortcuts: ReturnType<typeof shortcut>[] = [], editorOnly = false) {
  return {
    label,
    editorOnly,
    match: (event: KeyboardEvent) => shortcuts.some((binding) => binding.match(event)),
    docs: shortcuts.map(({ combo, description }) => ({ combo, description })),
  };
}

function tabShortcut(key: "[" | "]", description: string) {
  return { ...shortcut(key, description, { modifier: "Mod" }), editorKey: `Mod-${key}` };
}

export const TAB_SWITCH_SHORTCUTS = [tabShortcut("[", "Previous tab"), tabShortcut("]", "Next tab")] as const;

const nonTypingAltShift = {
  modifier: "Alt",
  shift: true,
  when: (event: KeyboardEvent) => !event.defaultPrevented && !event.isComposing && !event.repeat && !isTypingTarget(event.target),
} as const;

export const COMMANDS = {
  openPalette: command("Command palette", [
    shortcut("P", "Open the command palette", { modifier: "Mod", shift: true }),
    shortcut("K", "Open the command palette", { modifier: "Mod", when: (event) => !event.defaultPrevented }),
  ]),
  toggleHelp: command("Show keyboard shortcuts", [
    shortcut("/", "Show this list", { modifier: "Alt", shift: true }),
    shortcut("/", "Show this list (when not typing)", { shift: true }),
  ]),
  saveCode: command("Format and save", [shortcut("S", "Format the code and save", { modifier: "Mod" })], true),
  formatCode: command("Format code", [shortcut("F", "Format the code", { modifier: "Alt", shift: true })], true),
  restartTypeChecker: command("TypeScript: Restart type checker", [], true),
  resetProblem: command("Reset the whole problem", [], true),
  previousTab: command("Previous tab", [TAB_SWITCH_SHORTCUTS[0]]),
  nextTab: command("Next tab", [TAB_SWITCH_SHORTCUTS[1]]),
  toggleWrap: command("Toggle word wrap", [shortcut("Z", "Toggle word wrap", { modifier: "Alt" })], true),
  changeTheme: command("Change theme"),
  copySolution: command("Copy the solution", [
    shortcut("A", "Copy the solution (solution file tab, when its editor is not focused)", {
      modifier: "Mod",
      when: (event) => !isTypingTarget(event.target),
    }),
  ], true),
  sendFeedback: command("Send feedback"),
  searchProblems: command("Search problems", [shortcut("/", "Search problems")]),
  openEditor: command("Open the editor", [shortcut("E", "Open the editor and focus it (reopens the file tab if it was closed)")], true),
  openResult: command("Open the result", [shortcut("R", "Open the result (reopens the tab if it was closed)")]),
  toggleSolution: command("Show or hide the solution files", [shortcut("Y", "Show or hide the solution files", nonTypingAltShift)], true),
  openPreview: command("Open preview in a new tab", [shortcut("O", "Open the current result or solution preview in a new tab", nonTypingAltShift)], true),
  toggleProblem: command("Show or hide the README", [shortcut("Q", "Show or hide the README")]),
  markDone: command("Problem: Mark as done"),
  markNotDone: command("Problem: Mark as not done"),
  showFiles: command("Show the Files panel", [shortcut("X", "Show the Files panel and focus the file list", { modifier: "Mod", shift: true })], true),
};

export type CommandId = keyof typeof COMMANDS;

export const SETTINGS_ITEMS: { command: CommandId; label: string; accelerator: string }[] = [
  { command: "openPalette", label: "Command palette", accelerator: "P" },
  { command: "changeTheme", label: "Change theme", accelerator: "T" },
  { command: "toggleHelp", label: "Keyboard shortcuts", accelerator: "K" },
];

export const FILE_TREE_KEYS = {
  down: "ArrowDown",
  up: "ArrowUp",
  first: "Home",
  last: "End",
  expand: "ArrowRight",
  collapse: "ArrowLeft",
  open: "Enter",
  openWithSpace: " ",
  rename: "F2",
  menu: "ContextMenu",
  menuWithShift: "F10",
} as const;

function fileTreeKeyLabel(key: string) {
  if (key === FILE_TREE_KEYS.openWithSpace) return "Space";
  if (key === FILE_TREE_KEYS.menu) return "Menu key";
  return key.replace(/^Arrow/, "");
}

type HelpEntry = { docs: ShortcutDoc[]; editorOnly?: boolean };

// Handled by the focused element, not the command registry.
const ELEMENT_KEYS: HelpEntry[] = [
  {
    docs: [{ combo: "Esc", description: "Leave the editor or the problem search, so the single-key shortcuts work" }],
  },
  {
    docs: [{ combo: "Left/Right, Home, End", description: "Move between tabs (when a tab has focus)" }],
  },
  { docs: [{ combo: "Delete", description: "Close the focused tab" }] },
  {
    editorOnly: true,
    docs: [
      { combo: [FILE_TREE_KEYS.up, FILE_TREE_KEYS.down, FILE_TREE_KEYS.first, FILE_TREE_KEYS.last].map(fileTreeKeyLabel).join(", "), description: "Move between files (when the file list has focus)" },
      { combo: [FILE_TREE_KEYS.collapse, FILE_TREE_KEYS.expand].map(fileTreeKeyLabel).join("/"), description: "Collapse or expand folders and move between parent and child rows" },
      { combo: [FILE_TREE_KEYS.open, FILE_TREE_KEYS.openWithSpace].map(fileTreeKeyLabel).join(" or "), description: "Open the focused file or toggle the focused folder" },
      { combo: FILE_TREE_KEYS.rename, description: "Rename the focused file or folder" },
      { combo: `Shift+${FILE_TREE_KEYS.menuWithShift} or ${fileTreeKeyLabel(FILE_TREE_KEYS.menu)}`, description: "Open the file menu for the focused file or folder" },
    ],
  },
  {
    docs: [{ combo: "Up/Down, Enter (command palette)", description: "Move through the commands and run the highlighted one" }],
  },
  {
    docs: [{ combo: "Up/Down, Home, End, then Enter or Esc (theme dialog)", description: "Choose a theme, then close the dialog to apply it" }],
  },
  {
    docs: SETTINGS_ITEMS.map(({ accelerator, label }) => ({ combo: `${accelerator} (settings menu)`, description: label })),
  },
  {
    editorOnly: true,
    docs: [{ combo: "N, F, R or D (file menu)", description: "New file, new folder, rename or delete, while the file menu is open" }],
  },
];

const HELP_ENTRIES: HelpEntry[] = [...Object.values(COMMANDS), ...ELEMENT_KEYS];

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
    { combo: "Ctrl+Left/Right (Mac: Option+Left/Right)", description: "Move by word, stopping at each punctuation mark" },
    { combo: "Alt+Left/Right (Mac: Ctrl+Left/Right)", description: "Move by syntax" },
    { combo: "Ctrl/Cmd+Enter", description: "Insert a blank line below" },
    { combo: "Alt+Shift+A (Mac: Ctrl+Shift+A)", description: "Block comment" },
    { combo: "Ctrl/Cmd+Alt/Option+\\", description: "Re-indent the selection" },
    { combo: "Ctrl/Cmd+Shift+\\", description: "Jump to the matching bracket" },
    { combo: "Ctrl+Shift+[ / ] (Mac: Cmd+Option+[ / ])", description: "Fold or unfold" },
    { combo: "Ctrl+Alt/Option+[ / ]", description: "Fold or unfold everything" },
    { combo: "Ctrl/Cmd+G or F3", description: "Next match (add Shift for previous)" },
    { combo: "Ctrl/Cmd+Alt/Option+G", description: "Go to a line" },
    { combo: "Ctrl/Cmd+U", description: "Undo the last selection change" },
    { combo: "Ctrl/Cmd+Shift+M", description: "Open the problems panel" },
    { combo: "F8", description: "Jump to the next problem" },
    { combo: "Ctrl+M (Mac: Shift+Option+M)", description: "Switch Tab between indenting and moving focus" },
  ],
};
