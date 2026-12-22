import { PracticeShell } from "../_lib/PracticeShell";

export default function ComponentPracticeLayout({ children }: LayoutProps<"/component-practice">) {
  return <PracticeShell set="component-practice">{children}</PracticeShell>;
}
