"use client";

import { starterText } from "./files";
import type { StarterFile } from "./files";
import { ResetButton } from "./ResetButton";
import { resetFile, useFileModified } from "./useFiles";

// Resets only the open file. A file the learner made has no starter to go back to, so it gets no button.
export function ResetControl({ problem, starter, fileId }: { problem: string; starter: StarterFile[]; fileId: string }) {
  const modified = useFileModified(problem, fileId, starter);

  return starterText(starter, fileId) === undefined ? null : <ResetButton disabled={!modified} onReset={() => resetFile(problem, fileId)} />;
}
