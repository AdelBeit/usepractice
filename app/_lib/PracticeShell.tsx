import type { ReactNode } from "react";
import { CommandListener } from "./command-registry";
import { CommandPalette } from "./CommandPalette";
import { FeedbackDialog } from "./FeedbackDialog";
import type { SetId } from "./problem-set";
import { getProblemItems } from "./problems";
import { ShortcutsHelp } from "./ShortcutsHelp";
import { ThemeApplier } from "./ThemeApplier";
import { ThemeDialog } from "./ThemeDialog";
import { themeCss } from "./themes";

export function PracticeShell({ set, children }: { set: SetId; children: ReactNode }) {
  const feedbackEmail = process.env.FEEDBACK_TO_EMAIL;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: themeCss() }} />
      <ThemeApplier />
      <CommandListener />
      <ShortcutsHelp />
      <CommandPalette set={set} problems={getProblemItems(set)} />
      <ThemeDialog />
      <FeedbackDialog set={set} encodedEmail={feedbackEmail && btoa(feedbackEmail)} />
      {children}
    </>
  );
}
