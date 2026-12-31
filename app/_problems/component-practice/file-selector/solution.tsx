import { useState } from "react";

export type FileNode = { id: string; name: string; children?: FileNode[] };

const leafIds = (node: FileNode): string[] => (node.children ? node.children.flatMap(leafIds) : [node.id]);

function TreeNode({
   node,
   selected,
   onToggle,
}: {
   node: FileNode;
   selected: ReadonlySet<string>;
   onToggle: (node: FileNode) => void;
}) {
   const [open, setOpen] = useState(true);
   const checked = leafIds(node).every((id) => selected.has(id));

   return (
      <li>
         <input type="checkbox" aria-label={node.name} checked={checked} onChange={() => onToggle(node)} />{" "}
         {node.children ? (
            <>
               <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
                  {open ? "▾" : "▸"} {node.name}
               </button>
               {open && (
                  <ul className="ml-6">
                     {node.children.map((child) => (
                        <TreeNode key={child.id} node={child} selected={selected} onToggle={onToggle} />
                     ))}
                  </ul>
               )}
            </>
         ) : (
            node.name
         )}
      </li>
   );
}

export function FileSelector({ root }: { root: FileNode }) {
   const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

   function toggle(node: FileNode) {
      const ids = leafIds(node);
      setSelected((current) => {
         const next = new Set(current);
         const allSelected = ids.every((id) => current.has(id));
         for (const id of ids) {
            if (allSelected) next.delete(id);
            else next.add(id);
         }
         return next;
      });
   }

   return (
      <ul>
         <TreeNode node={root} selected={selected} onToggle={toggle} />
      </ul>
   );
}
