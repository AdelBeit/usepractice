"use client";

const BUTTON = "rounded border border-current/30 px-3 py-1 text-sm hover:border-current";

type EmptyTabsProps = { entryName: string; onOpenEntry: () => void; onOpenResult: () => void };

export function EmptyTabs({ entryName, onOpenEntry, onOpenResult }: EmptyTabsProps) {
  return (
    <div data-empty-tabs="" className="flex h-[calc(100vh-2.5rem)] flex-col items-center justify-center gap-4 p-6 text-center">
      <div>
        <p className="font-semibold">No tabs open</p>
        <p className="mt-1 text-sm">Closing a tab does not delete the file. Open one to keep working.</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={onOpenEntry} className={BUTTON}>
          Open {entryName}
        </button>
        <button type="button" onClick={onOpenResult} className={BUTTON}>
          Open Result
        </button>
      </div>
    </div>
  );
}
