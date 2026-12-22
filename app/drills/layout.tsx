import type { ReactNode } from "react";
import { PracticeShell } from "../_lib/PracticeShell";

export default function DrillsLayout({ children }: { children: ReactNode }) {
  return <PracticeShell set="drills">{children}</PracticeShell>;
}
