import { useState } from "react";

export type ToggleSwitchProps = {
   label: string;
   defaultChecked?: boolean;
   onChange?: (checked: boolean) => void;
};

export function ToggleSwitch({ label, defaultChecked = false, onChange }: ToggleSwitchProps) {
   const [checked, setChecked] = useState(defaultChecked);

   const toggle = () => {
      setChecked(!checked);
      onChange?.(!checked);
   };

   return (
      <div className="flex items-center gap-2">
         <button type="button" role="switch" aria-checked={checked} onClick={toggle}>
            {label}
         </button>
         <span>{checked ? "On" : "Off"}</span>
      </div>
   );
}
