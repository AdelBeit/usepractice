import { useEffect } from "react";
import { Provider } from "react-redux";
import { BillPage } from "../BillPage";
import { loadStars, loadTheme } from "../storage";
import { ItemCard } from "./ItemCard";
import { hydrate, store, toggleFilter, toggleTheme, useAppDispatch, useAppSelector } from "./store";
import { Toasts } from "./Toasts";

function ConnectedBills() {
   const theme = useAppSelector((state) => state.theme);
   const filterOpen = useAppSelector((state) => state.filterOpen);
   const dispatch = useAppDispatch();

   // localStorage and cookies only exist in the browser, so load them after mount.
   useEffect(() => {
      dispatch(hydrate({ stars: loadStars(), theme: loadTheme() }));
   }, [dispatch]);

   return (
      <BillPage
         theme={theme}
         filterOpen={filterOpen}
         onToggleTheme={() => dispatch(toggleTheme())}
         onToggleFilter={() => dispatch(toggleFilter())}
         Card={ItemCard}
         Toasts={Toasts}
      />
   );
}

export function Bills() {
   return (
      <Provider store={store}>
         <ConnectedBills />
      </Provider>
   );
}
