import { useState } from "react";

export type Variant = { color: string; price: number };

export type Product = {
   id: string;
   name: string;
   category: string;
   brand: string;
   rating: number;
   addedAt: string;
   variants: Variant[];
};

export type SortKey = "newest" | "rating" | "priceAsc" | "priceDesc";

export type Filters = { category: Set<string>; brand: Set<string>; color: Set<string>; minRating: number };

export type Query = { filters: Filters; sort: SortKey; page: number };

export const PAGE_SIZE = 4;

type SetGroup = "category" | "brand" | "color";

const GROUPS: { key: SetGroup; label: string }[] = [
   { key: "category", label: "Category" },
   { key: "brand", label: "Brand" },
   { key: "color", label: "Color" },
];

const lowest = (product: Product) => Math.min(...product.variants.map((variant) => variant.price));
const highest = (product: Product) => Math.max(...product.variants.map((variant) => variant.price));

const SORTS: Record<SortKey, { label: string; compare: (a: Product, b: Product) => number }> = {
   newest: { label: "Newest", compare: (a, b) => b.addedAt.localeCompare(a.addedAt) },
   rating: { label: "Top rated", compare: (a, b) => b.rating - a.rating },
   priceAsc: { label: "Price: low to high", compare: (a, b) => lowest(a) - lowest(b) },
   priceDesc: { label: "Price: high to low", compare: (a, b) => highest(b) - highest(a) },
};

const emptyFilters = (): Filters => ({ category: new Set(), brand: new Set(), color: new Set(), minRating: 0 });

function matches(product: Product, filters: Filters) {
   const inGroup = (group: Set<string>, value: string) => group.size === 0 || group.has(value);
   return (
      inGroup(filters.category, product.category) &&
      inGroup(filters.brand, product.brand) &&
      (filters.color.size === 0 || product.variants.some((variant) => filters.color.has(variant.color))) &&
      product.rating >= filters.minRating
   );
}

export function selectProducts(products: Product[], { filters, sort, page }: Query) {
   const matching = products.filter((product) => matches(product, filters)).sort(SORTS[sort].compare);
   const pageCount = Math.max(1, Math.ceil(matching.length / PAGE_SIZE));
   const start = (Math.min(page, pageCount) - 1) * PAGE_SIZE;
   return { items: matching.slice(start, start + PAGE_SIZE), total: matching.length, pageCount };
}

function optionsFor(products: Product[], group: SetGroup) {
   const values = group === "color" ? products.flatMap((product) => product.variants.map((variant) => variant.color)) : products.map((product) => product[group]);
   return [...new Set(values)].sort();
}

function ProductCard({ product }: { product: Product }) {
   const cheapest = product.variants.reduce((best, variant) => (variant.price < best.price ? variant : best));
   const [color, setColor] = useState(cheapest.color);
   const selected = product.variants.find((variant) => variant.color === color) ?? cheapest;

   return (
      <li>
         <h3>{product.name}</h3>
         <p>Rating {product.rating}</p>
         <p>${selected.price}</p>
         <div className="flex gap-2">
            {product.variants.map((variant) => (
               <button key={variant.color} type="button" aria-pressed={variant.color === selected.color} onClick={() => setColor(variant.color)}>
                  {variant.color}
               </button>
            ))}
         </div>
      </li>
   );
}

export function ProductBrowser({ products }: { products: Product[] }) {
   const [filters, setFilters] = useState(emptyFilters);
   const [sort, setSort] = useState<SortKey>("newest");
   const [page, setPage] = useState(1);
   const { items, total, pageCount } = selectProducts(products, { filters, sort, page });
   const current = Math.min(page, pageCount);
   const active = filters.category.size + filters.brand.size + filters.color.size + (filters.minRating > 0 ? 1 : 0);

   function toggle(group: SetGroup, value: string) {
      const next = new Set(filters[group]);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      setFilters({ ...filters, [group]: next });
      setPage(1);
   }

   return (
      <div className="grid gap-4">
         <div className="flex flex-wrap gap-6">
            {GROUPS.map(({ key, label }) => (
               <fieldset key={key}>
                  <legend>{label}</legend>
                  {optionsFor(products, key).map((value) => (
                     <label key={value} className="block">
                        <input type="checkbox" checked={filters[key].has(value)} onChange={() => toggle(key, value)} /> {value}
                     </label>
                  ))}
               </fieldset>
            ))}
            <label>
               Min rating{" "}
               <select
                  value={filters.minRating}
                  onChange={(event) => {
                     setFilters({ ...filters, minRating: Number(event.target.value) });
                     setPage(1);
                  }}
               >
                  <option value={0}>Any</option>
                  <option value={3}>3+</option>
                  <option value={4}>4+</option>
               </select>
            </label>
            <label>
               Sort{" "}
               <select
                  value={sort}
                  onChange={(event) => {
                     setSort(event.target.value as SortKey);
                     setPage(1);
                  }}
               >
                  {(Object.keys(SORTS) as SortKey[]).map((key) => (
                     <option key={key} value={key}>
                        {SORTS[key].label}
                     </option>
                  ))}
               </select>
            </label>
         </div>
         {active > 0 ? (
            <button
               type="button"
               onClick={() => {
                  setFilters(emptyFilters());
                  setPage(1);
               }}
            >
               Clear all ({active})
            </button>
         ) : null}
         <p>{total === 1 ? "1 product" : `${total} products`}</p>
         {total === 0 ? (
            <p>No products match</p>
         ) : (
            <>
               <ul className="grid gap-3">
                  {items.map((product) => (
                     <ProductCard key={product.id} product={product} />
                  ))}
               </ul>
               <div className="flex items-center gap-3">
                  <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)}>
                     Previous
                  </button>
                  <span>
                     Page {current} of {pageCount}
                  </span>
                  <button type="button" disabled={current === pageCount} onClick={() => setPage(current + 1)}>
                     Next
                  </button>
               </div>
            </>
         )}
      </div>
   );
}
