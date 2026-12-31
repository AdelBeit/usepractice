import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "./queries";
import type { Item } from "./types";

// TODO: your code goes here

export function useMarkPaid() {
   const queryClient = useQueryClient();
   return useMutation({
      mutationFn: (id: string) =>
         request<Item>(`/api/items/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ paid: true }),
         }),
      // Cancels any refresh that started before the payment, then loads fresh data.
      onSuccess: () =>
         Promise.all([
            queryClient.invalidateQueries({ queryKey: ["items"] }),
            queryClient.invalidateQueries({ queryKey: ["guest"] }),
         ]),
   });
}
