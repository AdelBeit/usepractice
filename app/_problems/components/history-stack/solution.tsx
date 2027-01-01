import { useReducer, useState } from "react";

type Entry = { label: string; delta: number };
type State = { value: number; history: Entry[] };
type Action = { type: "increment" } | { type: "decrement" } | { type: "add"; amount: number } | { type: "undo" };

function record(state: State, entry: Entry): State {
   return { value: state.value + entry.delta, history: [...state.history, entry] };
}

function reducer(state: State, action: Action): State {
   switch (action.type) {
      case "increment":
         return record(state, { label: "Increment", delta: 1 });
      case "decrement":
         return record(state, { label: "Decrement", delta: -1 });
      case "add":
         return record(state, { label: `Add ${action.amount}`, delta: action.amount });
      case "undo": {
         const last = state.history.at(-1);
         if (!last) return state;
         return { value: state.value - last.delta, history: state.history.slice(0, -1) };
      }
   }
}

export function HistoryStack() {
   const [state, dispatch] = useReducer(reducer, { value: 0, history: [] });
   const [amount, setAmount] = useState("");

   function add() {
      if (amount.trim() === "" || Number.isNaN(Number(amount))) return;
      dispatch({ type: "add", amount: Number(amount) });
      setAmount("");
   }

   return (
      <div className="grid gap-2">
         <p>{state.value}</p>
         <div className="flex gap-2">
            <button type="button" onClick={() => dispatch({ type: "increment" })}>
               Increment
            </button>
            <button type="button" onClick={() => dispatch({ type: "decrement" })}>
               Decrement
            </button>
            <button type="button" onClick={() => dispatch({ type: "undo" })} disabled={state.history.length === 0}>
               Undo
            </button>
         </div>
         <div className="flex gap-2">
            <input type="number" aria-label="Amount" value={amount} onChange={(event) => setAmount(event.target.value)} />
            <button type="button" onClick={add}>
               Add
            </button>
         </div>
         <ul>
            {state.history.map((entry, index) => (
               <li key={index}>{entry.label}</li>
            ))}
         </ul>
      </div>
   );
}
