"use client";

import { useState } from "react";
import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type MenuItem = { label: string; onSelect: () => void };
type DropdownMenuProps = { label: string; items: MenuItem[] };

function Demo({ DropdownMenu }: { DropdownMenu: ComponentType<DropdownMenuProps> }) {
   const [last, setLast] = useState("nothing yet");
   const items = ["Rename", "Duplicate", "Archive", "Delete"].map((label) => ({
      label,
      onSelect: () => setLast(label),
   }));
   return (
      <div className="grid gap-4">
         <div className="flex gap-6">
            <DropdownMenu label="Actions" items={items} />
            <DropdownMenu label="More" items={items.slice(0, 2)} />
         </div>
         <p>Last action: {last}</p>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo DropdownMenu={exported<ComponentType<DropdownMenuProps>>(userModule, "DropdownMenu")} />
      </div>
   );
}
