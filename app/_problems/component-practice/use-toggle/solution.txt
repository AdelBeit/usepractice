import { useState } from "react";

export function useToggle<T>(options: T[]): [T, () => void] {
   const [index, setIndex] = useState(0);
   const toggle = () => setIndex((current) => (current + 1) % options.length);
   return [options[index], toggle];
}
