import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { fetchCities } from "../_lib/mock-api";

export function FetchCities() {
   const [query, setQuery] = useState("");
   const [debouncedQuery, setDebouncedQuery] = useState("");
   const [selected, setSelected] = useState("");

   useEffect(() => {
      const timer = setTimeout(() => setDebouncedQuery(query), 300);
      return () => clearTimeout(timer);
   }, [query]);

   const term = debouncedQuery.trim();
   const enabled = term.length >= 2 && term !== selected;
   const { data, error, isFetching } = useQuery({
      queryKey: ["cities", term],
      queryFn: () => fetchCities(term),
      enabled,
      placeholderData: keepPreviousData,
   });

   function select(city: string) {
      setSelected(city);
      setQuery(city);
   }

   return (
      <div className="grid gap-2">
         <label className="grid gap-1">
            City
            <input value={query} onChange={(event) => setQuery(event.target.value)} />
         </label>
         {selected && <p>Selected: {selected}</p>}
         {enabled && isFetching && <p>Searching...</p>}
         {enabled && error && <p role="alert">{error.message}</p>}
         {enabled && data && !isFetching && data.length === 0 && <p>No cities found</p>}
         {enabled && data && data.length > 0 && (
            <ul className="grid justify-items-start gap-1">
               {data.map((city) => (
                  <li key={city}>
                     <button type="button" onClick={() => select(city)}>
                        {city}
                     </button>
                  </li>
               ))}
            </ul>
         )}
      </div>
   );
}
