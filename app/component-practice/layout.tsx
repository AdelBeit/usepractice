import { CommandListener } from "../_lib/command-registry";
import { CommandPalette } from "../_lib/CommandPalette";
import { HOME_SET } from "../_lib/problem-set";
import { getProblemItems } from "../_lib/problems";
import { ShortcutsHelp } from "../_lib/ShortcutsHelp";
import { ThemeApplier } from "../_lib/ThemeApplier";
import { ThemeDialog } from "../_lib/ThemeDialog";
import { themeCss } from "../_lib/themes";

export default function ComponentPracticeLayout({ children }: LayoutProps<"/component-practice">) {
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
