import { useState } from "react";
import type { FormEvent } from "react";

type Operator = "+" | "-" | "*" | "/";

const OPERATIONS: Record<Operator, (a: number, b: number) => number> = {
   "+": (a, b) => a + b,
   "-": (a, b) => a - b,
   "*": (a, b) => a * b,
   "/": (a, b) => a / b,
};

export function MathCalculator() {
   const [first, setFirst] = useState("");
   const [second, setSecond] = useState("");
   const [operator, setOperator] = useState<Operator>("+");
   const [message, setMessage] = useState("");

   function calculate(event: FormEvent) {
      event.preventDefault();
      if (first.trim() === "" || second.trim() === "") {
         setMessage("Enter both numbers");
      } else if (operator === "/" && Number(second) === 0) {
         setMessage("Cannot divide by zero");
      } else {
         setMessage(`Result is: ${OPERATIONS[operator](Number(first), Number(second))}`);
      }
   }

   return (
      <form aria-label="Math Calculator" onSubmit={calculate} className="flex flex-wrap items-center gap-2">
         <input type="number" aria-label="First number" value={first} onChange={(event) => setFirst(event.target.value)} />
         <select aria-label="Choose operator" value={operator} onChange={(event) => setOperator(event.target.value as Operator)}>
            <option value="+">+</option>
            <option value="-">-</option>
            <option value="*">*</option>
            <option value="/">/</option>
         </select>
         <input type="number" aria-label="Second number" value={second} onChange={(event) => setSecond(event.target.value)} />
         <button type="submit">Calculate</button>
         {message && <p className="basis-full">{message}</p>}
      </form>
   );
}
