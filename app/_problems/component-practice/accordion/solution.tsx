import { useId, useState } from "react";

export type AccordionItem = { id: string; title: string; content: string };

export function Accordion({ items, multiple = false }: { items: AccordionItem[]; multiple?: boolean }) {
   const baseId = useId();
   const [openIds, setOpenIds] = useState<string[]>([]);

   function toggle(id: string) {
      setOpenIds((prev) => {
         if (prev.includes(id)) return prev.filter((openId) => openId !== id);
         return multiple ? [...prev, id] : [id];
      });
   }

   return (
      <div>
         {items.map((item) => {
            const isOpen = openIds.includes(item.id);
            const buttonId = `${baseId}-button-${item.id}`;
            const panelId = `${baseId}-panel-${item.id}`;
            return (
               <div key={item.id}>
                  <h3>
                     <button type="button" id={buttonId} aria-expanded={isOpen} aria-controls={panelId} onClick={() => toggle(item.id)}>
                        {item.title}
                     </button>
                  </h3>
                  {isOpen && (
                     <div id={panelId} role="region" aria-labelledby={buttonId}>
                        {item.content}
                     </div>
                  )}
               </div>
            );
         })}
      </div>
   );
}
