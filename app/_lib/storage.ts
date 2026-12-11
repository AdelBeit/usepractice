import { useStore } from "zustand";
import { createStore } from "zustand/vanilla";

export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(key: string, text: string) {
  try {
    localStorage.setItem(key, text);
  } catch {}
}

export function removeStored(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {}
}

type StorageState = { onClient: boolean; copies: Record<string, string> };

// One localStorage key per value. The tab keeps a copy of what it wrote, so saving keeps working when localStorage is blocked.
export function createStorageStore() {
  const store = createStore<StorageState>()(() => ({ onClient: false, copies: {} }));
  // The server and the hydration render use the initial state, so only later renders see the client's.
  if (typeof window !== "undefined") store.setState({ onClient: true });

  const read = (key: string): string | null => store.getState().copies[key] ?? readStored(key);

  // Storage changes before the store, so whoever is told about the change reads the new value.
  function write(key: string, text: string) {
    writeStored(key, text);
    store.setState(({ copies }) => ({ copies: { ...copies, [key]: text } }));
  }

  function remove(key: string) {
    removeStored(key);
    store.setState(({ copies }) => {
      const kept = { ...copies };
      delete kept[key];
      return { copies: kept };
    });
  }

  // Drops this tab's copies, so storage is read again.
  const forget = () => store.setState({ copies: {} });

  // For a change made elsewhere, which keeps this tab's copies.
  const refresh = () => store.setState({});

  // Reads like `useValue`, without subscribing.
  const peek = <T>(select: () => T, serverValue: T): T => (store.getState().onClient ? select() : serverValue);

  // `select` reads storage and must return the same value until something stored changes.
  function useValue<T>(select: () => T, serverValue: T): T {
    return useStore(store, (state) => (state.onClient ? select() : serverValue));
  }

  return { read, write, remove, forget, refresh, peek, useValue, subscribe: store.subscribe };
}
