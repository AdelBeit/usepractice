"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type ComboboxProps = { label: string; options: string[] };

const FRUITS = [
   "Apple", "Apricot", "Banana", "Blueberry", "Cherry", "Grape", "Kiwi", "Lemon",
   "Mango", "Orange", "Papaya", "Peach", "Pear", "Pineapple", "Plum", "Strawberry",
];

function Demo({ Combobox }: { Combobox: ComponentType<ComboboxProps> }) {
   return (
      <div>
         <Combobox label="Favorite fruit" options={FRUITS} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo Combobox={exported<ComponentType<ComboboxProps>>(userModule, "Combobox")} />;
}
