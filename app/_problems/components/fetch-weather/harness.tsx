"use client";

import { useState } from "react";
import type { ComponentType } from "react";
import { ApiControls } from "@/app/_lib/ApiControls";
import { QueryDemo } from "@/app/_lib/QueryDemo";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type WeatherProps = { date: Date };

function Demo({ Weather }: { Weather: ComponentType<WeatherProps> }) {
   const [offset, setOffset] = useState(0);
   const date = new Date(2025, 5, 1 + offset);
   return (
      <div className="grid gap-4">
         <div className="flex gap-2">
            <button type="button" onClick={() => setOffset((o) => o - 1)}>Previous day</button>
            <button type="button" onClick={() => setOffset((o) => o + 1)}>Next day</button>
         </div>
         <Weather date={date} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <QueryDemo>
            <ApiControls />
            <Demo Weather={exported<ComponentType<WeatherProps>>(userModule, "Weather")} />
         </QueryDemo>
      </div>
   );
}
