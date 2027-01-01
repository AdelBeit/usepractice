import { useReducer } from "react";

type Action = { type: "digit"; digit: string } | { type: "delete" } | { type: "clear" };

function reducer(number: string, action: Action) {
   switch (action.type) {
      case "digit":
         return number + action.digit;
      case "delete":
         return number.slice(0, -1);
      case "clear":
         return "";
   }
}

export function PhoneApp() {
   const [number, dispatch] = useReducer(reducer, "");

   function call() {
      alert(number);
      dispatch({ type: "clear" });
   }

   return (
      <div className="grid gap-3">
         <p>{number}</p>
         <div className="flex flex-wrap gap-2">
            {[..."0123456789"].map((digit) => (
               <button key={digit} type="button" onClick={() => dispatch({ type: "digit", digit })}>
                  {digit}
               </button>
            ))}
         </div>
         <div className="flex gap-2">
            <button type="button" disabled={!number} onClick={() => dispatch({ type: "delete" })}>
               Delete
            </button>
            <button type="button" disabled={!number} onClick={call}>
               Call
            </button>
         </div>
      </div>
   );
}
