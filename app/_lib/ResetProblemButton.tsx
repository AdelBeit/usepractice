"use client";

import { RefreshCw } from "lucide-react";
import type { StarterFile } from "./files";
import { resetProblem } from "./reset-problem";
import { useConfirmClick } from "./ResetButton";
import { useIsModified } from "./useFiles";

export function ResetProblemButton({ problem, starter, className }: { problem: string; starter: StarterFile[]; className: string }) {
  const modified = useIsModified(problem, starter);
  const { confirming, click } = useConfirmClick(() => resetProblem(problem));
  const label = confirming ? "Click again to reset the whole problem" : "Reset the whole problem";

  return (
    <button type="button" disabled={!modified} onClick={click} aria-label={label} title={label} className={`${className} disabled:opacity-40 ${confirming ? "border-current bg-current/10" : ""}`}>
      <RefreshCw aria-hidden="true" className="size-4" />
    </button>
  );
}
