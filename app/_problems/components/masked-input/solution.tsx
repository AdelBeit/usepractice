import { useLayoutEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

export type MaskedInputProps = {
   label: string;
   mask: string;
   defaultValue?: string;
   onChange?: (digits: string) => void;
};

const digitsOf = (text: string, max: number) => text.replace(/\D/g, "").slice(0, max);

export function applyMask(digits: string, mask: string): string {
   let out = "";
   let used = 0;
   for (const char of mask) {
      if (used >= digits.length) break;
      if (char === "#") {
         out += digits[used];
         used += 1;
      } else {
         out += char;
      }
   }
   return out;
}

function caretAfter(formatted: string, digitCount: number): number {
   if (digitCount === 0) return 0;
   let seen = 0;
   for (let index = 0; index < formatted.length; index += 1) {
      if (/\d/.test(formatted[index])) {
         seen += 1;
         if (seen === digitCount) return index + 1;
      }
   }
   return formatted.length;
}

export function MaskedInput({ label, mask, defaultValue = "", onChange }: MaskedInputProps) {
   const max = [...mask].filter((char) => char === "#").length;
   const [state, setState] = useState<{ digits: string; caret: number | null }>({ digits: digitsOf(defaultValue, max), caret: null });
   const inputRef = useRef<HTMLInputElement>(null);
   const formatted = applyMask(state.digits, mask);

   useLayoutEffect(() => {
      if (state.caret === null) return;
      const position = caretAfter(applyMask(state.digits, mask), state.caret);
      inputRef.current?.setSelectionRange(position, position);
   }, [state, mask]);

   function handleChange(event: ChangeEvent<HTMLInputElement>) {
      const { value, selectionStart } = event.currentTarget;
      const inputType = event.nativeEvent instanceof InputEvent ? event.nativeEvent.inputType : "";
      let digits = digitsOf(value, max);
      let caret = digitsOf(value.slice(0, selectionStart ?? value.length), max).length;

      if (digits === state.digits && inputType === "deleteContentBackward" && caret > 0) {
         digits = digits.slice(0, caret - 1) + digits.slice(caret);
         caret -= 1;
      } else if (digits === state.digits && inputType === "deleteContentForward" && caret < digits.length) {
         digits = digits.slice(0, caret) + digits.slice(caret + 1);
      }

      setState({ digits, caret });
      if (digits !== state.digits) onChange?.(digits);
   }

   return (
      <label>
         {label}{" "}
         <input ref={inputRef} value={formatted} inputMode="numeric" autoComplete="off" onChange={handleChange} />
      </label>
   );
}
