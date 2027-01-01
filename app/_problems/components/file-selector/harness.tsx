"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type FileNode = { id: string; name: string; children?: FileNode[] };
type FileSelectorProps = { root: FileNode };

const ROOT: FileNode = {
   id: "project",
   name: "project",
   children: [
      { id: "src", name: "src", children: [{ id: "index", name: "index.tsx" }, { id: "app", name: "app.tsx" }] },
      { id: "docs", name: "docs", children: [{ id: "readme", name: "readme.md" }] },
      { id: "pkg", name: "package.json" },
   ],
};

function Demo({ FileSelector }: { FileSelector: ComponentType<FileSelectorProps> }) {
   return (
      <div>
         <FileSelector root={ROOT} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo FileSelector={exported<ComponentType<FileSelectorProps>>(userModule, "FileSelector")} />;
}
