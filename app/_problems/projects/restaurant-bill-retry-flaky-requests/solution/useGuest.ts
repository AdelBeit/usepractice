import { useEffect, useState } from "react";
import type { Guest } from "./types";

// Shared by every row, so each guest is requested once.
const cache = new Map<string, Guest>();
const inflight = new Map<string, Promise<Guest>>();

const MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 300;

class HttpError extends Error {
   constructor(public status: number) {
      super(`HTTP ${status}`);
   }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchGuest(id: string): Promise<Guest> {
   for (let attempt = 1; ; attempt++) {
      try {
         const res = await fetch(`/api/guests/${id}?d=flaky`);
         if (!res.ok) throw new HttpError(res.status);
         return (await res.json()) as Guest;
      } catch (e) {
         // A 4xx means the request itself is wrong, so trying again won't help.
         const isClientError = e instanceof HttpError && e.status < 500;
         if (isClientError || attempt === MAX_ATTEMPTS) throw e;
      }
      await sleep(RETRY_DELAY_MS * 2 ** (attempt - 1));
   }
}

function loadGuest(id: string): Promise<Guest> {
   const pending = inflight.get(id);
   if (pending) return pending;
   const promise = fetchGuest(id)
      .then((guest) => {
         cache.set(id, guest);
         return guest;
      })
      .finally(() => {
         inflight.delete(id);
      });
   inflight.set(id, promise);
   return promise;
}

export function useGuest(id: string) {
   const [, rerender] = useState(0);
   const [error, setError] = useState<string | null>(null);
   const guest = cache.get(id);

   useEffect(() => {
      if (cache.has(id)) return;
      let ignore = false;
      loadGuest(id)
         .then(() => {
            if (!ignore) rerender((n) => n + 1);
         })
         .catch((e: Error) => {
            if (!ignore) setError(e.message);
         });
      return () => {
         ignore = true;
      };
   }, [id]);

   return { guest, loading: !guest && !error, error };
}
