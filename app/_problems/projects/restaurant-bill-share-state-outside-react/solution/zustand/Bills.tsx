import { useEffect } from "react";
import { BillPage } from "../BillPage";
import { ItemCard } from "./ItemCard";
import { useAppStore } from "./store";
import { Toasts } from "./Toasts";

export function Bills() {
   const theme = useAppStore((state) => state.theme);
   const filterOpen = useAppStore((state) => state.filterOpen);
   const { hydrate, toggleTheme, toggleFilter } = useAppStore.getState();

   useEffect(() => hydrate(), [hydrate]);

   return <BillPage theme={theme} filterOpen={filterOpen} onToggleTheme={toggleTheme} onToggleFilter={toggleFilter} Card={ItemCard} Toasts={Toasts} />;
}
