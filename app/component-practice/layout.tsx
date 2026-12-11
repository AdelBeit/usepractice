import { CommandListener } from "../_lib/command-registry";
import { CommandPalette } from "../_lib/CommandPalette";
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
      <CommandPalette />
      <ThemeDialog />
      {children}
    </>
  );
}
