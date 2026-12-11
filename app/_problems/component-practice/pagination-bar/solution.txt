import { Fragment, useState } from "react";

export type PaginationBarProps = {
   totalPages: number;
   initialPage?: number;
   onChange?: (page: number) => void;
};

export function PaginationBar({ totalPages, initialPage = 1, onChange }: PaginationBarProps) {
   const [page, setPage] = useState(initialPage);

   function goTo(next: number) {
      setPage(next);
      onChange?.(next);
   }

   const shown = [...new Set([1, page - 1, page, page + 1, totalPages])]
      .filter((n) => n >= 1 && n <= totalPages)
      .sort((a, b) => a - b);

   const pageButton = (n: number) => (
      <button type="button" aria-current={n === page ? "page" : undefined} onClick={() => goTo(n)}>
         {n}
      </button>
   );

   return (
      <nav aria-label="Pagination" className="flex gap-2">
         <button type="button" disabled={page <= 1} onClick={() => goTo(page - 1)}>
            Previous
         </button>
         {shown.map((n, i) => {
            const gap = i === 0 ? 0 : n - shown[i - 1] - 1;
            return (
               <Fragment key={n}>
                  {gap === 1 && pageButton(n - 1)}
                  {gap > 1 && <span>…</span>}
                  {pageButton(n)}
               </Fragment>
            );
         })}
         <button type="button" disabled={page >= totalPages} onClick={() => goTo(page + 1)}>
            Next
         </button>
      </nav>
   );
}
