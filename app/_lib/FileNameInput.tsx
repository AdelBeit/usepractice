"use client";

import { useEffect, useId, useRef, useState } from "react";

export type NameSource = "enter" | "blur";

type FileNameInputProps = {
  label: string;
  initial: string;
  selection: [number, number];
  error: string | null;
  // Returns true when the edit is over.
  onSubmit: (value: string, source: NameSource) => boolean;
  onCancel: () => void;
  onEdit: () => void;
};

export function FileNameInput({ label, initial, selection, error, onSubmit, onCancel, onEdit }: FileNameInputProps) {
  const input = useRef<HTMLInputElement>(null);
  // Set once Enter or Esc settled the edit, so the blur that follows does not settle it again.
  const settled = useRef(false);
  const [value, setValue] = useState(initial);
  const errorId = useId();
  const [start, end] = selection;

  useEffect(() => {
    input.current?.focus({ preventScroll: true });
    input.current?.setSelectionRange(start, end);
    input.current?.scrollIntoView({ block: "nearest" });
  }, [start, end]);

  return (
    <div className="min-w-0 flex-1">
      <input
        ref={input}
        aria-label={label}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        value={value}
        spellCheck={false}
        autoComplete="off"
        onChange={(event) => {
          setValue(event.target.value);
          onEdit();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            settled.current = onSubmit(value.trim(), "enter");
          } else if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            settled.current = true;
            onCancel();
          }
        }}
        onBlur={() => {
          if (!settled.current) settled.current = onSubmit(value.trim(), "blur");
        }}
        className={`w-full rounded border bg-(--background) px-1.5 py-0.5 text-sm outline-none ${error ? "border-(--error)" : "border-current"}`}
      />
      {error ? (
        <p id={errorId} role="alert" className="mt-1 rounded border border-(--error) bg-(--error)/10 px-1.5 py-1 text-xs">
          {error}
        </p>
      ) : null}
    </div>
  );
}
