import { useEffect, useState } from "react";
import { acquireFakeServer } from "./fake-server";

// Keeps the fake server running while mounted. True once it can answer requests.
export function useFakeServer(): boolean {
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
  return ready;
}
