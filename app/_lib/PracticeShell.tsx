import type { ReactNode } from "react";
import { CommandListener } from "./command-registry";
import { CommandPalette } from "./CommandPalette";
import { HOME_SET } from "./problem-set";
import { getProblemItems } from "./problems";
import { ShortcutsHelp } from "./ShortcutsHelp";
import { ThemeApplier } from "./ThemeApplier";
import { ThemeDialog } from "./ThemeDialog";
import { themeCss } from "./themes";

export function PracticeShell({ children }: { children: ReactNode }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: themeCss() }} />
      <ThemeApplier />
      <CommandListener />
      <ShortcutsHelp />
      <CommandPalette problems={getProblemItems(HOME_SET)} />
      <ThemeDialog />
      {children}
    </>
  );
}
