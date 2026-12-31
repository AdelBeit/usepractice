import { QueryErrorResetBoundary, useSuspenseQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { fetchWelcomeMessage } from "../_lib/mock-api";
import { ErrorBoundary } from "../_lib/QueryDemo";

function Message() {
   const { data } = useSuspenseQuery({ queryKey: ["welcome"], queryFn: fetchWelcomeMessage });
   return <p>{data}</p>;
}

export function WelcomeCard() {
   return (
      <QueryErrorResetBoundary>
         {({ reset }) => (
            <ErrorBoundary
               fallback={(error, resetBoundary) => (
                  <div role="alert">
                     <p>{error.message}</p>
                     <button
                        type="button"
                        onClick={() => {
                           reset();
                           resetBoundary();
                        }}
                     >
                        Retry
                     </button>
                  </div>
               )}
            >
               <Suspense fallback={<p>Loading...</p>}>
                  <Message />
               </Suspense>
            </ErrorBoundary>
         )}
      </QueryErrorResetBoundary>
   );
}
