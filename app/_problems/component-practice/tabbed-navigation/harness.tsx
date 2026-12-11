"use client";

import type { ComponentType, ReactNode } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type TabbedNavigationConfig = { id: string; title: string; content: ReactNode }[];
type TabbedNavigationComponent = ComponentType<{ tabbedNavigationConfig: TabbedNavigationConfig }>;

const CONFIG: TabbedNavigationConfig = [
   { id: "home", title: "Home", content: <p>Welcome home.</p> },
   { id: "docs", title: "Docs", content: <p>Read the docs.</p> },
   { id: "about", title: "About", content: <p>About this app.</p> },
];

function Demo({ TabbedNavigation }: { TabbedNavigation: TabbedNavigationComponent }) {
   return (
      <div>
         <TabbedNavigation tabbedNavigationConfig={CONFIG} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo TabbedNavigation={exported<TabbedNavigationComponent>(userModule, "TabbedNavigation")} />;
}
