import { useState } from "react";

export function useValidatedState<T>(initial: T, validate: (value: T) => string | null) {
   const [value, setValue] = useState(initial);
   const [touched, setTouched] = useState(false);
   const message = validate(value);

   const update = (next: T) => {
      setValue(next);
      setTouched(true);
   };

   return { value, setValue: update, error: touched ? message : null, isValid: message === null };
}
