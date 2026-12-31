"use client";

import { useEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import { evaluateModule } from "./evaluate-module";
import { acquireFakeServer } from "./fake-server";
import FakeServerHarness from "./FakeServerHarness";
import { IsolatedPreview } from "./IsolatedPreview";
import { clearRunning, lastRunHung, markRunning } from "./run-flag";
import { buildFiles, runnerReady } from "./runner-client";
import type { FileMap } from "./runner-types";
import type { UserModule } from "./user-module";

type HarnessComponent = ComponentType<{ userModule: UserModule }>;

type Outcome = { userModule: UserModule | null; error: string | null };

function Runner({ files, entry, Harness, runKey }: { files: FileMap; entry: string; Harness: HarnessComponent; runKey: string }) {
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const server = useRef<ReturnType<typeof acquireFakeServer> | null>(null);
  const usesFakeServer = Harness === FakeServerHarness;

  // Held here and not in the harness, so the server stays on when the learner's code crashes.
  useEffect(
    () => () => {
      server.current?.release();
      server.current = null;
    },
    [attempt],
  );

  useEffect(() => {
    let cancelled = false;

    async function build() {
      // Only the fake server can answer a download, so other problems keep everything in one file.
      const result = await buildFiles(files, entry, usesFakeServer);
      if (cancelled || !result?.ok || !usesFakeServer) return result;
      // The code can send a request as soon as it runs, so the server has to be ready first.
      server.current ??= acquireFakeServer();
      await server.current.ready;
      return result;
    }

    build().then(
      (result) => {
        if (cancelled || !result) return;
        if (!result.ok) {
          setOutcome({ userModule: null, error: result.errors.join("\n") });
          return;
        }
        markRunning(runKey);
        try {
          setOutcome({ userModule: evaluateModule(result.text, result.split), error: null });
        } catch (error) {
          setOutcome({ userModule: null, error: String(error) });
        }
      },
      (error) => {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : String(error));
      },
    );
    return () => {
      cancelled = true;
    };
  }, [files, entry, usesFakeServer, runKey, attempt]);

  // A frozen tab runs neither of these, so a real hang still leaves the flag behind.
  useEffect(() => {
    const clear = () => clearRunning(runKey);
    window.addEventListener("pagehide", clear);
    return () => {
      window.removeEventListener("pagehide", clear);
      clear();
    };
  }, [runKey]);

  if (loadError !== null) {
    return (
      <div role="alert" className="border border-current/30 p-4 text-sm">
        <p className="mb-3">The code runner could not load. {loadError}</p>
        <button
          type="button"
          onClick={() => {
            setLoadError(null);
            setAttempt((count) => count + 1);
          }}
          className="rounded-none border border-current/50 px-3 py-1 hover:border-current"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!outcome) {
    return runnerReady() ? null : (
      <p role="status" className="animate-pulse p-4 text-sm">
        Loading the code runner. The first load can take a few seconds.
      </p>
    );
  }

  const { userModule, error } = outcome;
  return (
    <>
      {error ? (
        <pre role="alert" className="mb-3 overflow-x-auto whitespace-pre-wrap rounded border border-(--error)/50 bg-(--error)/10 p-3 text-sm text-(--error)">
          {error}
        </pre>
      ) : null}
      {userModule ? (
        <IsolatedPreview
          Harness={Harness}
          userModule={userModule}
          onError={(renderError) => setOutcome((current) => (current?.userModule === userModule ? { userModule, error: String(renderError) } : current))}
        />
      ) : null}
    </>
  );
}

export function LiveResult({ runKey, files, entry, active, Harness }: { runKey: string; files: FileMap; entry: string; active: boolean; Harness: HarnessComponent }) {
  const [shown, setShown] = useState(files);
  const [heldFiles, setHeldFiles] = useState<FileMap | null>(() => (lastRunHung(runKey) ? files : null));
  const held = heldFiles !== null && heldFiles === files;
  if (heldFiles !== null && !held) {
    // Editing the held code releases the hold.
    clearRunning(runKey);
    setHeldFiles(null);
    setShown(files);
  }
  if (active && shown !== files) setShown(files);

  if (held) {
    return (
      <div role="alert" className="border border-current/30 p-4 text-sm">
        <p className="mb-3">The last run of this code never finished, so it was not started again. It may contain a loop that does not end.</p>
        <button type="button" onClick={() => setHeldFiles(null)} className="rounded-none border border-current/50 px-3 py-1 hover:border-current">
          Run it anyway
        </button>
        <p className="mt-3 opacity-60">Editing the code also clears this.</p>
      </div>
    );
  }

  return <Runner files={shown} entry={entry} Harness={Harness} runKey={runKey} />;
}
