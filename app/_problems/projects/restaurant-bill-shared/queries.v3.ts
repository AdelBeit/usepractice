import { useQuery } from "@tanstack/react-query";
import type { Guest, Item } from "./types.v3";

const REFRESH_EVERY_MS = 10_000;

export async function request<T>(url: string, init?: RequestInit): Promise<T> {
   const res = await fetch(url, init);
   if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new Error(body?.error ?? `HTTP ${res.status}`);
   }
   return (await res.json()) as T;
}

export function useItems() {
   return useQuery({
      queryKey: ["items"],
      queryFn: ({ signal }) => request<Item[]>("/api/items?d=slow", { signal }),
      refetchInterval: REFRESH_EVERY_MS,
      staleTime: REFRESH_EVERY_MS,
   });
}

export function useGuest(id: string) {
   return useQuery({
      queryKey: ["guest", id],
      queryFn: ({ signal }) => request<Guest>(`/api/guests/${id}`, { signal }),
      refetchInterval: REFRESH_EVERY_MS,
      staleTime: REFRESH_EVERY_MS,
   });
}

export function useGuests() {
   return useQuery({
      queryKey: ["guests"],
      queryFn: ({ signal }) => request<Guest[]>("/api/guests", { signal }),
   });
}
