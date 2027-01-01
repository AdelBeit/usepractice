import { PracticeShell } from "../_lib/PracticeShell";

export default function ComponentsLayout({ children }: LayoutProps<"/components">) {
  return <PracticeShell set="components">{children}</PracticeShell>;
}
