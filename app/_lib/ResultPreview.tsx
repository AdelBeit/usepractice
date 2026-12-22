"use client";

import { useEffect, useState } from "react";
import type { ComponentType } from "react";
import { PREVIEW_SETTLE_MS } from "./constants";
import { entryName } from "./files";
import type { StarterFile } from "./files";
import { LiveResult } from "./LiveResult";
import { LiveSkeleton } from "./LiveSkeleton";
import { isSolutionSource } from "./problem-set";
import { useFiles, useHydrated } from "./useFiles";
import type { UserModule } from "./user-module";

type Harness = ComponentType<{ userModule: UserModule }>;
type PreviewProps = { problem: string; starter: StarterFile[]; Harness: Harness };

// The storage event fires once per key the other tab writes, so a burst of edits is built once.
function Preview({ problem, starter, Harness }: PreviewProps) {
  const { toFileMap } = useFiles(problem, starter);
  const latest = toFileMap();
  const [files, setFiles] = useState(latest);

  useEffect(() => {
    const timer = setTimeout(() => setFiles(latest), PREVIEW_SETTLE_MS);
    return () => clearTimeout(timer);
  }, [latest]);

  return <LiveResult runKey={problem} files={files} entry={entryName(starter)} active Harness={Harness} />;
}

// Never touches the learner's files, and keeps its own hung-run flag.
function SolutionPreview({ problem, name, entry, solution, Harness }: { problem: string; name: string; entry: string; solution: string; Harness: Harness }) {
  const [files] = useState(() => ({ [entry]: solution }));

  useEffect(() => {
    document.title = `${name} solution`;
  }, [name]);

  return (
    <>
      <p className="mb-4 w-fit rounded-full bg-current/10 px-2.5 py-0.5 font-mono text-xs">Solution</p>
      <LiveResult runKey={`${problem}:solution`} files={files} entry={entry} active Harness={Harness} />
    </>
  );
}

export function ResultPreview({ name, solution, ...props }: PreviewProps & { name: string; solution?: string }) {
  const ready = useHydrated();
  const showSolution = ready && solution !== undefined && isSolutionSource(window.location.search);

  return (
    <main className="min-h-screen p-6">
      {!ready ? <LiveSkeleton /> : showSolution ? <SolutionPreview problem={props.problem} name={name} entry={entryName(props.starter)} solution={solution} Harness={props.Harness} /> : <Preview {...props} />}
    </main>
  );
}
