import { memo, useCallback, useState } from "react";

type Product = { id: string; name: string; tags: string[] };

const TagButton = memo(function TagButton({ tag, active, onToggle }: { tag: string; active: boolean; onToggle: (tag: string) => void }) {
   return (
      <button type="button" aria-pressed={active} onClick={() => onToggle(tag)}>
         {tag}
      </button>
   );
});

export function ProductFilters({ products }: { products: Product[] }) {
   const [selected, setSelected] = useState<string[]>([]);

   const toggle = useCallback((tag: string) => {
      setSelected((current) => (current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag]));
   }, []);

   const allTags = [...new Set(products.flatMap((p) => p.tags))].sort();
   const visible = products.filter((p) => selected.every((tag) => p.tags.includes(tag)));

   return (
      <div className="grid gap-4">
         <div className="flex gap-2">
            {allTags.map((tag) => (
               <TagButton key={tag} tag={tag} active={selected.includes(tag)} onToggle={toggle} />
            ))}
         </div>
         <ul>
            {visible.map((p) => <li key={p.id}>{p.name} ({p.tags.join(", ")})</li>)}
         </ul>
      </div>
   );
}
