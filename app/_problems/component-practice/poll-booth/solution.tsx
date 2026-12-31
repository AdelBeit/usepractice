import { QueryErrorResetBoundary, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { pollApi } from "../_lib/mock-api";
import { ErrorBoundary } from "../_lib/QueryDemo";

const POLL_KEY = ["poll"];

function Poll() {
   const queryClient = useQueryClient();
   const { data: poll } = useSuspenseQuery({ queryKey: POLL_KEY, queryFn: pollApi.get });
   const vote = useMutation({
      mutationFn: pollApi.vote,
      onSuccess: (updated) => queryClient.setQueryData(POLL_KEY, updated),
   });
   const total = poll.options.reduce((sum, option) => sum + option.votes, 0);

   return (
      <div className="grid gap-2">
         <h2>{poll.question}</h2>
         {poll.options.map((option) => (
            <button key={option.id} type="button" disabled={vote.isPending} onClick={() => vote.mutate(option.id)}>
               {option.label} {option.votes} votes ({Math.round((option.votes / total) * 100)}%)
            </button>
         ))}
      </div>
   );
}

export function PollBooth() {
   return (
      <QueryErrorResetBoundary>
         {({ reset }) => (
            <ErrorBoundary
               fallback={(_error, resetBoundary) => (
                  <div>
                     <p>Could not load the poll</p>
                     <button
                        type="button"
                        onClick={() => {
                           reset();
                           resetBoundary();
                        }}
                     >
                        Try again
                     </button>
                  </div>
               )}
            >
               <Suspense fallback={<p>Loading poll...</p>}>
                  <Poll />
               </Suspense>
            </ErrorBoundary>
         )}
      </QueryErrorResetBoundary>
   );
}
