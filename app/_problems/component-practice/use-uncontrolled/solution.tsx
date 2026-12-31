import { useState } from "react";

export function useUncontrolled<T>({ value, defaultValue, onChange }: { value?: T; defaultValue: T; onChange?: (next: T) => void }): [T, (next: T) => void] {
   const [inner, setInner] = useState(defaultValue);

   const setValue = (next: T) => {
      if (value === undefined) setInner(next);
      onChange?.(next);
   };

   return [value !== undefined ? value : inner, setValue];
}
