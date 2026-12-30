import { useCallback, useEffect, useRef, useState } from "react";

export function useCopyToClipboard(resetMs = 2000): {
   copied: boolean;
   error: Error | null;
   copy: (text: string) => Promise<void>;
} {
   const [copied, setCopied] = useState(false);
   const [error, setError] = useState<Error | null>(null);
   const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

   useEffect(() => () => clearTimeout(timer.current), []);

   const copy = useCallback(
      async (text: string) => {
         try {
            await navigator.clipboard.writeText(text);
            clearTimeout(timer.current);
            setError(null);
            setCopied(true);
            timer.current = setTimeout(() => setCopied(false), resetMs);
         } catch (e) {
            clearTimeout(timer.current);
            setCopied(false);
            setError(e instanceof Error ? e : new Error(String(e)));
         }
      },
      [resetMs],
   );

   return { copied, error, copy };
}
