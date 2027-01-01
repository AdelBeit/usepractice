"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type LocationData = Record<string, Record<string, string[]>>;

const DATA = {
   "United States": {
      Texas: ["Austin", "Dallas", "Houston"],
      California: ["Los Angeles", "San Diego", "San Francisco"],
   },
   Canada: {
      Ontario: ["Toronto", "Ottawa"],
      Quebec: ["Montreal", "Quebec City"],
   },
   Germany: {
      Bavaria: ["Munich", "Nuremberg"],
   },
};

function Demo({ LocationPicker }: { LocationPicker: ComponentType<{ data: LocationData }> }) {
   return (
      <div>
         <LocationPicker data={DATA} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo LocationPicker={exported<ComponentType<{ data: LocationData }>>(userModule, "LocationPicker")} />;
}
