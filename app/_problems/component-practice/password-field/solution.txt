import { useRef, useState } from "react";

function getStrength(password: string) {
   if (!password) return null;
   if (password.length >= 12 && /\d/.test(password) && /[A-Z]/.test(password)) return "Strong";
   return password.length >= 8 ? "Okay" : "Weak";
}

export function PasswordField() {
   const [password, setPassword] = useState("");
   const [visible, setVisible] = useState(false);
   const inputRef = useRef<HTMLInputElement>(null);
   const strength = getStrength(password);

   function toggleVisible() {
      const input = inputRef.current;
      if (!input) return;
      const { selectionStart, selectionEnd } = input;
      setVisible(!visible);
      input.focus();
      input.setSelectionRange(selectionStart, selectionEnd);
   }

   return (
      <div>
         <label>
            Password{" "}
            <input
               ref={inputRef}
               type={visible ? "text" : "password"}
               value={password}
               onChange={(event) => setPassword(event.target.value)}
            />
         </label>{" "}
         <button type="button" aria-pressed={visible} onClick={toggleVisible}>
            {visible ? "Hide" : "Show"}
         </button>
         {strength && <p>Strength: {strength}</p>}
      </div>
   );
}
