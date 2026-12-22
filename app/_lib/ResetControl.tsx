"use client";

import type { StarterFile } from "./files";
import { ResetButton } from "./ResetButton";
import { resetLayout } from "./tab-layout";
import { resetFiles, useIsModified } from "./useFiles";

export function ResetControl({ problem, starter }: { problem: string; starter: StarterFile[] }) {
  const modified = useIsModified(problem, starter);

  function reset() {
    resetFiles(problem);
    resetLayout(problem);
  }

  return modified ? <ResetButton onReset={reset} /> : null;
}
