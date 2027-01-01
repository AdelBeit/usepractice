"use client";

import type { ComponentType, ReactNode } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type TabsParts = {
   Tabs: ComponentType<{ defaultValue: string; children: ReactNode }>;
   TabList: ComponentType<{ label: string; children: ReactNode }>;
   Tab: ComponentType<{ value: string; children: ReactNode }>;
   TabPanel: ComponentType<{ value: string; children: ReactNode }>;
};

function Demo({ Tabs, TabList, Tab, TabPanel }: TabsParts) {
   return (
      <div>
         <div className="grid gap-8">
            <Tabs defaultValue="account">
               <TabList label="Settings">
                  <Tab value="account">Account</Tab>
                  <Tab value="billing">Billing</Tab>
               </TabList>
               <TabPanel value="account"><p>Account settings</p></TabPanel>
               <TabPanel value="billing"><p>Billing settings</p></TabPanel>
            </Tabs>
            <Tabs defaultValue="b">
               <TabList label="Second example">
                  <Tab value="a">One</Tab>
                  <Tab value="b">Two</Tab>
                  <Tab value="c">Three</Tab>
               </TabList>
               <TabPanel value="a"><p>First</p></TabPanel>
               <TabPanel value="b"><p>Second</p></TabPanel>
               <TabPanel value="c"><p>Third</p></TabPanel>
            </Tabs>
         </div>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <Demo
         Tabs={exported<TabsParts["Tabs"]>(userModule, "Tabs")}
         TabList={exported<TabsParts["TabList"]>(userModule, "TabList")}
         Tab={exported<TabsParts["Tab"]>(userModule, "Tab")}
         TabPanel={exported<TabsParts["TabPanel"]>(userModule, "TabPanel")}
      />
   );
}
