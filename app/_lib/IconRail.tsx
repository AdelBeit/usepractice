"use client";

import { ArrowLeft, BookOpen, Files, Lightbulb, MessageSquareText, Palette, Settings } from "lucide-react";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { NavLink } from "../NavLink";
import { isCommandAvailable, runCommand, useCommand } from "./command-registry";
import { ContextMenu } from "./ContextMenu";
import type { MenuItem } from "./ContextMenu";
import { FEEDBACK_ENABLED } from "./feedback";
import { useKeyLabel } from "./key-labels";
import { listPath } from "./problem-set";
import { COMMANDS, SETTINGS_ITEMS } from "./shortcut-list";
import type { CommandId } from "./shortcut-list";
import { ShortcutHint, useShortcutOf } from "./ShortcutHint";
import { useHideSolution } from "./solution-files";
import { useWorkspace } from "./WorkspaceContext";
import type { SidePanel } from "./WorkspaceContext";

const RAIL_BUTTON =
  "relative flex size-9 items-center justify-center rounded border outline-offset-2 hover:border-current focus-visible:outline-2 focus-visible:outline-current";

type PanelButtonProps = { panel: SidePanel; label: string; command: CommandId; controls: string; children: ReactNode };

function PanelButton({ panel, label, command, controls, children }: PanelButtonProps) {
  const showing = useWorkspace((state) => !state.hidden && state.panel === panel);
  const togglePanel = useWorkspace((state) => state.togglePanel);
  const shortcutOf = useShortcutOf();

  return (
    <button
      type="button"
      onClick={() => togglePanel(panel)}
      aria-pressed={showing}
      aria-controls={controls}
      aria-label={label}
      title={`${label} (${shortcutOf(command)})`}
      className={`${RAIL_BUTTON} ${showing ? "border-current bg-current/10" : "border-transparent"}`}
    >
      {children}
      <ShortcutHint command={command} className="left-full top-1/2 ml-1 -translate-y-1/2" />
    </button>
  );
}

function SolutionButton({ problem }: { problem: string }) {
  const shown = useWorkspace((state) => state.solutionShown);
  const showSolution = useWorkspace((state) => state.showSolution);
  const hideSolution = useHideSolution(problem);
  const shortcutOf = useShortcutOf();
  const toggleSolution = shown ? hideSolution : showSolution;
  const title = shown ? "Hide solution" : "Show solution (read-only)";

  useCommand("toggleSolution", toggleSolution);

  return (
    <button
      type="button"
      onClick={toggleSolution}
      aria-pressed={shown}
      aria-controls="files-panel"
      aria-label="Show solution"
      title={`${title} (${shortcutOf("toggleSolution")})`}
      className={`${RAIL_BUTTON} ${shown ? "border-current bg-current/10" : "border-transparent"}`}
    >
      <Lightbulb aria-hidden="true" className="size-5" />
      <ShortcutHint command="toggleSolution" className="left-full top-1/2 ml-1 -translate-y-1/2" />
    </button>
  );
}

export function SettingsButton() {
  const keyLabel = useKeyLabel();
  const button = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; commands: typeof SETTINGS_ITEMS } | null>(null);
  const closedAt = useRef(-Infinity);
  const closedByThisPress = useRef(false);

  const items: MenuItem[] = (menu?.commands ?? []).map(({ command, label, accelerator }) => ({
    id: command,
    label,
    accelerator,
    shortcut: COMMANDS[command].docs[0] ? keyLabel(COMMANDS[command].docs[0].combo) : undefined,
    onSelect: () => {
      // Dialogs opened from here hand focus back to the button.
      button.current?.focus();
      runCommand(command);
    },
  }));

  return (
    <>
      <button
        ref={button}
        type="button"
        // The menu closes itself on this pointerdown, so the click that follows must not reopen it.
        onPointerDown={() => {
          closedByThisPress.current = performance.now() - closedAt.current < 50;
        }}
        onClick={(event) => {
          if (closedByThisPress.current) {
            closedByThisPress.current = false;
            return;
          }
          const rect = event.currentTarget.getBoundingClientRect();
          setMenu({ x: rect.right + 4, y: rect.bottom, commands: SETTINGS_ITEMS.filter(({ command }) => isCommandAvailable(command)) });
        }}
        aria-haspopup="menu"
        aria-expanded={menu !== null}
        aria-label="Settings"
        title="Settings"
        className={`${RAIL_BUTTON} border-transparent`}
      >
        <Settings aria-hidden="true" className="size-5" />
      </button>
      {menu ? (
        <ContextMenu
          label="Settings"
          x={menu.x}
          y={menu.y}
          items={items}
          onClose={(restoreFocus) => {
            closedAt.current = performance.now();
            setMenu(null);
            if (restoreFocus) button.current?.focus();
          }}
        />
      ) : null}
    </>
  );
}

export function IconRail({ problem, hasFiles, hasSolution }: { problem: string; hasFiles: boolean; hasSolution: boolean }) {
  const set = useWorkspace((state) => state.problemSet);

  return (
    <nav
      aria-label="Workspace"
      className="flex shrink-0 items-center gap-2 border-b border-current/20 p-2 lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:w-14 lg:flex-col lg:border-b-0 lg:border-r lg:px-2 lg:py-3"
    >
      <NavLink href={listPath(set)} aria-label="Back to all problems" title="Back to all problems" className={`${RAIL_BUTTON} border-transparent`}>
        <ArrowLeft aria-hidden="true" className="size-5" />
      </NavLink>
      <PanelButton panel="readme" label="README" command="toggleProblem" controls="problem-text">
        <BookOpen aria-hidden="true" className="size-5" />
      </PanelButton>
      {hasFiles ? (
        <PanelButton panel="files" label="Files" command="showFiles" controls="files-panel">
          <Files aria-hidden="true" className="size-5" />
        </PanelButton>
      ) : null}
      {hasSolution ? <SolutionButton problem={problem} /> : null}
      <button
        type="button"
        onClick={() => runCommand("changeTheme")}
        aria-label="Theme"
        title="Theme"
        className={`${RAIL_BUTTON} ml-auto border-transparent lg:ml-0 lg:mt-auto`}
      >
        <Palette aria-hidden="true" className="size-5" />
      </button>
      {FEEDBACK_ENABLED ? (
        <button type="button" onClick={() => runCommand("sendFeedback")} aria-label="Send feedback" title="Send feedback" className={`${RAIL_BUTTON} border-transparent`}>
          <MessageSquareText aria-hidden="true" className="size-5" />
        </button>
      ) : null}
      <SettingsButton />
    </nav>
  );
}
