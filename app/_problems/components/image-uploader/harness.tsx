"use client";

import { useMemo, useState } from "react";
import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type UploadFn = (file: File, options: { onProgress: (percent: number) => void; signal: AbortSignal }) => Promise<{ url: string }>;
type UploaderProps = { upload: UploadFn; maxFiles?: number; maxSizeKb?: number };
type Stats = { started: number; running: number; aborted: number };

function makeUpload(track: (update: (stats: Stats) => Stats) => void): UploadFn {
   return (file, { onProgress, signal }) =>
      new Promise((resolve, reject) => {
         let settled = false;
         let percent = 0;
         track((stats) => ({ ...stats, started: stats.started + 1, running: stats.running + 1 }));

         const settle = () => {
            settled = true;
            clearInterval(timer);
            track((stats) => ({ ...stats, running: stats.running - 1 }));
         };
         const timer = setInterval(() => {
            percent += 20;
            onProgress(percent);
            if (percent < 100) return;
            settle();
            if (file.name.includes("fail")) reject(new Error("Server said no"));
            else resolve({ url: `https://example.com/${file.name}` });
         }, 400);

         signal.addEventListener("abort", () => {
            if (settled) return;
            settle();
            track((stats) => ({ ...stats, aborted: stats.aborted + 1 }));
            reject(new DOMException("Aborted", "AbortError"));
         });
      });
}

function Demo({ ImageUploader }: { ImageUploader: ComponentType<UploaderProps> }) {
   const [stats, setStats] = useState<Stats>({ started: 0, running: 0, aborted: 0 });
   const [shown, setShown] = useState(true);
   const upload = useMemo(() => makeUpload(setStats), []);

   return (
      <div className="grid gap-4">
         <p>Put fail in a file name to see a failed upload. Each upload takes 2 seconds.</p>
         <p>
            Started {stats.started}, running {stats.running}, aborted {stats.aborted}
         </p>
         <div>
            <button type="button" onClick={() => setShown((value) => !value)}>
               {shown ? "Hide uploader" : "Show uploader"}
            </button>
         </div>
         {shown ? <ImageUploader upload={upload} /> : null}
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo ImageUploader={exported<ComponentType<UploaderProps>>(userModule, "ImageUploader")} />;
}
