"use client";

import { memo } from "react";
import type { ComponentType } from "react";
import { LiveResult } from "./LiveResult";
import { LiveSkeleton } from "./LiveSkeleton";
import { useFiles, useHydrated } from "./useFiles";
import type { UserModule } from "./user-module";

type ResultPanelProps = {
  problem: string;
  starter: string;
  active: boolean;
  Harness: ComponentType<{ userModule: UserModule }>;
};

export const ResultPanel = memo(function ResultPanel({ problem, starter, active, Harness }: ResultPanelProps) {
  const ready = useHydrated();
  const { toFileMap } = useFiles(problem, starter, { live: active });

  return ready ? <LiveResult runKey={problem} files={toFileMap()} active={active} Harness={Harness} /> : <LiveSkeleton />;
});
