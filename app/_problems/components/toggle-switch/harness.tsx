"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type ToggleSwitchProps = {
   label: string;
   defaultChecked?: boolean;
   onChange?: (checked: boolean) => void;
};

function Demo({ ToggleSwitch }: { ToggleSwitch: ComponentType<ToggleSwitchProps> }) {
   return (
      <div>
         <div className="grid gap-4">
            <ToggleSwitch label="Wi-Fi" />
            <ToggleSwitch label="Notifications" defaultChecked onChange={(value) => console.log("notifications", value)} />
         </div>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo ToggleSwitch={exported<ComponentType<ToggleSwitchProps>>(userModule, "ToggleSwitch")} />;
}
