import { PracticeShell } from "../_lib/PracticeShell";

export default function ComponentPracticeLayout({ children }: LayoutProps<"/component-practice">) {
  return <PracticeShell>{children}</PracticeShell>;
}
