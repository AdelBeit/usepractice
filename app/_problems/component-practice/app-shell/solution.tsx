import { useEffect, useState } from "react";

const PAGES = ["Home", "Reports", "Settings"];
const STORAGE_KEY = "shellSidebar";

export function AppShell() {
   const [page, setPage] = useState(PAGES[0]);
   const [sidebarOpen, setSidebarOpen] = useState(() => localStorage.getItem(STORAGE_KEY) !== "closed");

   useEffect(() => {
      document.title = `${page} | Shell`;
   }, [page]);

   useEffect(() => {
      localStorage.setItem(STORAGE_KEY, sidebarOpen ? "open" : "closed");
   }, [sidebarOpen]);

   useEffect(() => {
      function onKeyDown(event: KeyboardEvent) {
         if (event.key === "Escape") setSidebarOpen(false);
      }
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
   }, []);

   return (
      <div className="grid gap-4">
         <header>
            <button type="button" onClick={() => setSidebarOpen((prev) => !prev)}>
               Toggle sidebar
            </button>
         </header>
         <div className="flex gap-6">
            {sidebarOpen && (
               <nav className="grid content-start gap-1">
                  {PAGES.map((name) => (
                     <button key={name} type="button" aria-current={name === page ? "page" : undefined} onClick={() => setPage(name)}>
                        {name}
                     </button>
                  ))}
               </nav>
            )}
            <main>
               <h2>{page}</h2>
            </main>
         </div>
      </div>
   );
}
