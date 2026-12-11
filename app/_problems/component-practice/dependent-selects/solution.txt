import { useState } from "react";

export type LocationData = Record<string, Record<string, string[]>>;

export function LocationPicker({ data }: { data: LocationData }) {
   const [country, setCountry] = useState("");
   const [state, setState] = useState("");
   const [city, setCity] = useState("");

   const states = Object.keys(data[country] ?? {});
   const cities = data[country]?.[state] ?? [];

   return (
      <div className="grid gap-4">
         <label className="grid gap-1">
            Country
            <select
               value={country}
               onChange={(event) => {
                  setCountry(event.target.value);
                  setState("");
                  setCity("");
               }}
            >
               <option value="">Select a country</option>
               {Object.keys(data).map((name) => (
                  <option key={name} value={name}>
                     {name}
                  </option>
               ))}
            </select>
         </label>
         <label className="grid gap-1">
            State
            <select
               value={state}
               disabled={!country}
               onChange={(event) => {
                  setState(event.target.value);
                  setCity("");
               }}
            >
               <option value="">Select a state</option>
               {states.map((name) => (
                  <option key={name} value={name}>
                     {name}
                  </option>
               ))}
            </select>
         </label>
         <label className="grid gap-1">
            City
            <select value={city} disabled={!state} onChange={(event) => setCity(event.target.value)}>
               <option value="">Select a city</option>
               {cities.map((name) => (
                  <option key={name} value={name}>
                     {name}
                  </option>
               ))}
            </select>
         </label>
         {city && (
            <p>
               You picked: {city}, {state}, {country}
            </p>
         )}
      </div>
   );
}
