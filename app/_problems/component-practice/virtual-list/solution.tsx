import { useState } from "react";

export type VirtualListProps = {
   items: string[];
   itemHeight: number;
   height: number;
   overscan?: number;
};

export function VirtualList({ items, itemHeight, height, overscan = 3 }: VirtualListProps) {
   const [scrollTop, setScrollTop] = useState(0);
   const start = Math.max(Math.floor(scrollTop / itemHeight) - overscan, 0);
   const end = Math.min(Math.ceil((scrollTop + height) / itemHeight) + overscan, items.length);

   return (
      <div role="list" className="overflow-y-auto" style={{ height }} onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}>
         <div className="relative" style={{ height: items.length * itemHeight }}>
            {items.slice(start, end).map((item, offset) => (
               <div key={start + offset} role="listitem" className="absolute inset-x-0" style={{ top: (start + offset) * itemHeight, height: itemHeight }}>
                  {item}
               </div>
            ))}
         </div>
      </div>
   );
}
