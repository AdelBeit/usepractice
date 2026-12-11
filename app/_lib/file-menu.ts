import type { MenuItem } from "./ContextMenu";
import { folderOf } from "./file-tree";
import type { TreeRow } from "./file-tree";
import { ENTRY_ID } from "./files";

type FileMenuActions = {
  newFile: (folder: string) => void;
  newFolder: (folder: string) => void;
  rename: (id: string) => void;
  renameFolder: (path: string) => void;
  delete: (id: string) => void;
  deleteFolder: (path: string) => void;
};

// The items for a right-click on `row`, or on empty space when `row` is undefined.
export function fileMenuItems(row: TreeRow | undefined, actions: FileMenuActions): MenuItem[] {
  const folder = row?.kind === "folder" ? row.path : row?.kind === "file" ? folderOf(row.path) : "";
  const items: MenuItem[] = [
    { id: "new", label: "New file", accelerator: "N", onSelect: () => actions.newFile(folder) },
    { id: "new-folder", label: "New folder", accelerator: "F", onSelect: () => actions.newFolder(folder) },
  ];
  if (row?.kind === "folder") {
    items.push(
      { id: "rename", label: "Rename", accelerator: "R", onSelect: () => actions.renameFolder(row.path) },
      { id: "delete", label: "Delete", accelerator: "D", onSelect: () => actions.deleteFolder(row.path) },
    );
  }
  if (row?.kind === "file") {
    const entry = row.id === ENTRY_ID;
    items.push(
      {
        id: "rename",
        label: "Rename",
        accelerator: "R",
        disabledReason: entry ? "The entry file cannot be renamed." : undefined,
        onSelect: () => actions.rename(row.id),
      },
      {
        id: "delete",
        label: "Delete",
        accelerator: "D",
        disabledReason: entry ? "The entry file cannot be deleted." : undefined,
        onSelect: () => actions.delete(row.id),
      },
    );
  }
  return items;
}
