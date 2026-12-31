"use client";

import { useEffect, useState } from "react";
import DefaultExportHarness from "./DefaultExportHarness";
import { acquireFakeServer } from "./fake-server";
import type { UserModule } from "./user-module";

// For a problem that calls an API: waits for the fake server, then shows the entry file's default export.
export default function FakeServerHarness({ userModule }: { userModule: UserModule }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    const server = acquireFakeServer();
    server.ready.then(
      () => {
        if (!cancelled) setReady(true);
      },
      (reason) => {
        if (!cancelled) setError(new Error(`The fake API could not start. ${reason instanceof Error ? reason.message : String(reason)}`));
      },
    );
    return () => {
      cancelled = true;
      server.release();
    };
  }, []);

  if (error) throw error;
  return ready ? <DefaultExportHarness userModule={userModule} /> : null;
}
