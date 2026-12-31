import type { ReactNode } from "react";
import { PracticeShell } from "../_lib/PracticeShell";

export default function ProjectsLayout({ children }: { children: ReactNode }) {
  return <PracticeShell set="projects">{children}</PracticeShell>;
}
