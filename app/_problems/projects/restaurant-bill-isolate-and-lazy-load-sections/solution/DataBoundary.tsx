import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";

type Props<Data> = {
   query: UseQueryResult<Data>;
   // What is being loaded, for the messages.
   name: string;
   // Shown instead of the children when there is nothing to list.
   empty?: string | false;
   children: (data: Data) => ReactNode;
};

// The one place that handles loading, failed and empty data.
export function DataBoundary<Data>({ query, name, empty, children }: Props<Data>) {
   if (query.status === "pending") return <p>Loading {name}...</p>;
   if (query.status === "error") return <p role="alert">There was an error fetching {name}: {query.error.message}</p>;
   if (empty) return <p>{empty}</p>;
   return <>{children(query.data)}</>;
}
