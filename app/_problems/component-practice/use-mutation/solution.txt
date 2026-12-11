import { useCallback, useEffect, useRef, useState } from "react";

export type SubmitOptions<In, Out> = { onSuccess?: (data: Out, input: In) => void; onError?: (error: Error, input: In) => void };
export type Submit<In, Out> = {
   submit: (input: In) => Promise<Out | undefined>;
   status: "idle" | "pending" | "success" | "error";
   data: Out | undefined;
   error: Error | null;
   reset: () => void;
};

export function useMutation<In, Out>(action: (input: In) => Promise<Out>, options: SubmitOptions<In, Out> = {}): Submit<In, Out> {
   const [state, setState] = useState<Pick<Submit<In, Out>, "status" | "data" | "error">>({ status: "idle", data: undefined, error: null });
   const latest = useRef({ action, options });
   const calls = useRef(0);

   useEffect(() => {
      latest.current = { action, options };
   });

   // Bumping the counter makes any pending call stale.
   useEffect(() => {
      const counter = calls;
      return () => {
         counter.current += 1;
      };
   }, []);

   const submit = useCallback(async (input: In) => {
      const call = ++calls.current;
      setState({ status: "pending", data: undefined, error: null });

      let data: Out;
      try {
         data = await latest.current.action(input);
      } catch (cause) {
         const error = cause instanceof Error ? cause : new Error(String(cause));
         if (call === calls.current) {
            setState({ status: "error", data: undefined, error });
            latest.current.options.onError?.(error, input);
         }
         return undefined;
      }

      if (call === calls.current) {
         setState({ status: "success", data, error: null });
         latest.current.options.onSuccess?.(data, input);
      }
      return data;
   }, []);

   const reset = useCallback(() => {
      calls.current += 1;
      setState({ status: "idle", data: undefined, error: null });
   }, []);

   return { submit, ...state, reset };
}
