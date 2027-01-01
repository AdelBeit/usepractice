import { useEffect, useRef } from "react";
import { buildRows } from "./file-tree";
import type { FileEntry } from "./files";

type OpenProblem = { files: () => FileEntry[]; open: (id: string) => void };

let openProblem: OpenProblem | null = null;

// The palette sits outside the problem's page, so the page hands it the files and a way to open one.
export function usePaletteFiles(files: FileEntry[], open: (id: string) => void, available: boolean) {
  const latest = useRef({ files, open });

  useEffect(() => {
    latest.current = { files, open };
  });

  useEffect(() => {
    if (!available) return;
    const own: OpenProblem = { files: () => latest.current.files, open: (id) => latest.current.open(id) };
    openProblem = own;
    return () => {
      if (openProblem === own) openProblem = null;
    };
  }, [available]);
}

// In the order of the Files panel, or null when no problem is open.
export function paletteFiles(): FileEntry[] | null {
  if (!openProblem) return null;
  return buildRows({ files: openProblem.files() }, new Set()).flatMap((row) => (row.kind === "file" ? [{ id: row.id, name: row.path }] : []));
}

export const openPaletteFile = (id: string) => openProblem?.open(id);
