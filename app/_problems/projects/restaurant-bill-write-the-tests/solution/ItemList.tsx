import { memo, useMemo } from "react";
import { DataBoundary } from "./DataBoundary";
import { ItemCard } from "./ItemCard";
import { useItems } from "./queries";

export type PaidFilter = "all" | "paid" | "unpaid";
export type SortKey = "default" | "price-asc" | "price-desc" | "name";

type Props = {
   search: string;
   paidFilter: PaidFilter;
   sort: SortKey;
};

export const ItemList = memo(function ItemList({ search, paidFilter, sort }: Props) {
   const query = useItems();
   const items = query.data;

   const visible = useMemo(() => {
      if (!items) return [];
      const query = search.trim().toLowerCase();
      const filtered = items.filter(
         (item) =>
            (query === "" || item.name.toLowerCase().includes(query)) &&
            (paidFilter === "all" || item.paid === (paidFilter === "paid")),
      );
      if (sort === "default") return filtered;
      return filtered.sort((a, b) => {
         if (sort === "price-asc") return a.priceCents - b.priceCents || a.id.localeCompare(b.id);
         if (sort === "price-desc") return b.priceCents - a.priceCents || a.id.localeCompare(b.id);
         return a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
      });
   }, [items, search, paidFilter, sort]);

   return (
      <DataBoundary query={query} name="items" empty={visible.length === 0 && "No items match."}>
         {() => visible.map((item) => <ItemCard key={item.id} item={item} />)}
      </DataBoundary>
   );
});
