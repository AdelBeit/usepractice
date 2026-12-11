import { useCallback, useRef, useState } from "react";

export type UseInViewOptions = { rootMargin?: string; once?: boolean };

export function useInView<T extends Element>(
   options: UseInViewOptions = {},
): { ref: (node: T | null) => void; inView: boolean } {
   const { rootMargin = "0px", once = false } = options;
   const [inView, setInView] = useState(false);
   const observerRef = useRef<IntersectionObserver>(null);

   const ref = useCallback(
      (node: T | null) => {
         observerRef.current?.disconnect();
         observerRef.current = null;
         if (!node) return;
         const observer = new IntersectionObserver(
            ([entry]) => {
               setInView(entry.isIntersecting);
               if (once && entry.isIntersecting) observer.disconnect();
            },
            { rootMargin },
         );
         observer.observe(node);
         observerRef.current = observer;
      },
      [rootMargin, once],
   );

   return { ref, inView };
}
