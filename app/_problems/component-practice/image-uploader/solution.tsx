import { useEffect, useReducer, useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";

export type Status =
   | { kind: "waiting" }
   | { kind: "uploading"; percent: number }
   | { kind: "done"; url: string }
   | { kind: "failed"; message: string }
   | { kind: "canceled" };

export type UploadFn = (file: File, options: { onProgress: (percent: number) => void; signal: AbortSignal }) => Promise<{ url: string }>;

export type ImageUploaderProps = { upload: UploadFn; maxFiles?: number; maxSizeKb?: number };

type Item = { id: number; file: File; preview: string; status: Status };

type Action = { type: "add"; items: Item[] } | { type: "status"; id: number; status: Status } | { type: "remove"; id: number };

const MAX_PARALLEL = 2;

function reducer(items: Item[], action: Action): Item[] {
   switch (action.type) {
      case "add":
         return [...items, ...action.items];
      case "status":
         return items.map((item) => (item.id === action.id ? { ...item, status: action.status } : item));
      case "remove":
         return items.filter((item) => item.id !== action.id);
   }
}

function statusText(status: Status): string {
   switch (status.kind) {
      case "waiting":
         return "Waiting";
      case "uploading":
         return `Uploading ${status.percent}%`;
      case "done":
         return "Uploaded";
      case "failed":
         return `Failed: ${status.message}`;
      case "canceled":
         return "Canceled";
   }
}

const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes("Files");

export function ImageUploader({ upload, maxFiles = 3, maxSizeKb = 200 }: ImageUploaderProps) {
   const [items, dispatch] = useReducer(reducer, []);
   const [messages, setMessages] = useState<string[]>([]);
   const [dragging, setDragging] = useState(false);
   const depth = useRef(0);
   const nextId = useRef(1);
   const controllers = useRef(new Map<number, AbortController>());
   const latest = useRef(items);

   useEffect(() => {
      latest.current = items;
   });

   useEffect(() => {
      const running = controllers.current;
      return () => {
         for (const controller of running.values()) controller.abort();
         running.clear();
         for (const item of latest.current) URL.revokeObjectURL(item.preview);
      };
   }, []);

   useEffect(() => {
      const active = items.filter((item) => item.status.kind === "uploading").length;
      const waiting = items.filter((item) => item.status.kind === "waiting").slice(0, MAX_PARALLEL - active);

      for (const item of waiting) {
         if (controllers.current.has(item.id)) continue;
         const controller = new AbortController();
         controllers.current.set(item.id, controller);
         const report = (status: Status) => {
            if (!controller.signal.aborted) dispatch({ type: "status", id: item.id, status });
         };

         report({ kind: "uploading", percent: 0 });
         upload(item.file, { signal: controller.signal, onProgress: (percent) => report({ kind: "uploading", percent }) })
            .then(({ url }) => report({ kind: "done", url }))
            .catch((error: unknown) => report({ kind: "failed", message: error instanceof Error ? error.message : "Upload failed" }))
            .finally(() => {
               if (controllers.current.get(item.id) === controller) controllers.current.delete(item.id);
            });
      }
   }, [items, upload]);

   function addFiles(list: FileList | null) {
      if (!list) return;
      const found: string[] = [];
      const accepted: Item[] = [];
      let room = maxFiles - items.length;

      for (const file of Array.from(list)) {
         if (!file.type.startsWith("image/")) {
            found.push(`${file.name} is not an image`);
         } else if (file.size > maxSizeKb * 1024) {
            found.push(`${file.name} is over ${maxSizeKb} KB`);
         } else if (room <= 0) {
            const full = `Only ${maxFiles} images allowed`;
            if (!found.includes(full)) found.push(full);
         } else {
            room -= 1;
            accepted.push({ id: nextId.current++, file, preview: URL.createObjectURL(file), status: { kind: "waiting" } });
         }
      }

      setMessages(found);
      if (accepted.length > 0) dispatch({ type: "add", items: accepted });
   }

   function stop(item: Item) {
      controllers.current.get(item.id)?.abort();
      controllers.current.delete(item.id);
   }

   function cancel(item: Item) {
      stop(item);
      dispatch({ type: "status", id: item.id, status: { kind: "canceled" } });
   }

   function remove(item: Item) {
      stop(item);
      URL.revokeObjectURL(item.preview);
      dispatch({ type: "remove", id: item.id });
   }

   function onInputChange(event: ChangeEvent<HTMLInputElement>) {
      addFiles(event.target.files);
      event.target.value = "";
   }

   return (
      <div className="grid gap-3">
         <label
            className={`grid place-items-center rounded border-2 border-dashed p-8 ${dragging ? "bg-current/10" : ""}`}
            onDragEnter={(event) => {
               if (!hasFiles(event)) return;
               event.preventDefault();
               depth.current += 1;
               setDragging(true);
            }}
            onDragOver={(event) => {
               if (hasFiles(event)) event.preventDefault();
            }}
            onDragLeave={(event) => {
               if (!hasFiles(event)) return;
               depth.current = Math.max(0, depth.current - 1);
               if (depth.current === 0) setDragging(false);
            }}
            onDrop={(event) => {
               event.preventDefault();
               depth.current = 0;
               setDragging(false);
               addFiles(event.dataTransfer.files);
            }}
         >
            <span>{dragging ? "Release to upload" : "Drop images here or click to choose"}</span>
            <input type="file" accept="image/*" multiple aria-label="Choose images" className="sr-only" onChange={onInputChange} />
         </label>
         {messages.length > 0 ? (
            <ul role="alert">
               {messages.map((message) => (
                  <li key={message}>{message}</li>
               ))}
            </ul>
         ) : null}
         <ul className="grid gap-2">
            {items.map((item) => (
               <li key={item.id} className="flex items-center gap-3">
                  <img src={item.preview} alt={item.file.name} className="size-10 rounded object-cover" />
                  <span>{item.file.name}</span>
                  <span aria-live="polite">{statusText(item.status)}</span>
                  {item.status.kind === "waiting" || item.status.kind === "uploading" ? (
                     <button type="button" aria-label={`Cancel ${item.file.name}`} onClick={() => cancel(item)}>
                        Cancel
                     </button>
                  ) : null}
                  {item.status.kind === "failed" || item.status.kind === "canceled" ? (
                     <button type="button" aria-label={`Retry ${item.file.name}`} onClick={() => dispatch({ type: "status", id: item.id, status: { kind: "waiting" } })}>
                        Retry
                     </button>
                  ) : null}
                  <button type="button" aria-label={`Remove ${item.file.name}`} onClick={() => remove(item)}>
                     Remove
                  </button>
               </li>
            ))}
         </ul>
      </div>
   );
}
