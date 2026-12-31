// TODO: your code goes here
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Guest } from "./types";

// Shared by every row, so each guest is requested once.
const cache = new Map<string, Guest>();
const inflight = new Map<string, Promise<Guest>>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
   listeners.add(listener);
   return () => {
      listeners.delete(listener);
   };
}

function saveGuest(guest: Guest) {
   cache.set(guest.id, guest);
   listeners.forEach((listener) => listener());
}

const MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 300;

class HttpError extends Error {
   constructor(public status: number) {
      super(`HTTP ${status}`);
   }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchGuest(id: string, signal?: AbortSignal): Promise<Guest> {
   for (let attempt = 1; ; attempt++) {
      try {
         const res = await fetch(`/api/guests/${id}`, { signal });
         if (!res.ok) throw new HttpError(res.status);
         return (await res.json()) as Guest;
      } catch (e) {
         // A 4xx means the request itself is wrong, so trying again won't help.
         const isClientError = e instanceof HttpError && e.status < 500;
         if (isClientError || signal?.aborted || attempt === MAX_ATTEMPTS) throw e;
      }
      await sleep(RETRY_DELAY_MS * 2 ** (attempt - 1));
   }
}

function loadGuest(id: string): Promise<Guest> {
   const pending = inflight.get(id);
   if (pending) return pending;
   const promise = fetchGuest(id)
      .then((guest) => {
         saveGuest(guest);
         return guest;
      })
      .finally(() => {
         inflight.delete(id);
      });
   inflight.set(id, promise);
   return promise;
}

// A payment changes what a guest owes, so load every guest on screen again.
export function refreshGuests(signal: AbortSignal) {
   for (const id of cache.keys()) {
      fetchGuest(id, signal)
         .then(saveGuest)
         .catch(() => {
            // The old amount stays on screen until the next refresh.
         });
   }
}

export function useGuest(id: string) {
   const guest = useSyncExternalStore(subscribe, () => cache.get(id));
   const [error, setError] = useState<string | null>(null);

   useEffect(() => {
      if (cache.has(id)) return;
      let ignore = false;
      loadGuest(id).catch((e: Error) => {
         if (!ignore) setError(e.message);
      });
      return () => {
         ignore = true;
      };
   }, [id]);

   return { guest, loading: !guest && !error, error };
}
