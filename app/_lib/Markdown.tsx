"use client";

import { ChevronDown } from "lucide-react";
import { memo, useId, useState } from "react";
import type { ReactNode } from "react";

const H2_CLASS = "mb-2 mt-6 text-lg font-semibold";

// The button sits inside the heading, so screen readers still list it as a heading.
function CollapsibleSection({ title, children }: { title: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  const bodyId = useId();

  return (
    <>
      <h2 className={H2_CLASS}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen((value) => !value)}
          className="flex w-full items-center gap-2 rounded text-left hover:bg-current/5"
        >
          <span>{title}</span>
          <ChevronDown
            aria-hidden="true"
            className={`ml-auto size-4 shrink-0 motion-safe:transition-transform ${open ? "" : "-rotate-90"}`}
          />
        </button>
      </h2>
      <div id={bodyId} hidden={!open}>
        {children}
      </div>
    </>
  );
}

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const pattern = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const token = match[0];
    if (match[1]) {
      out.push(
        <code key={match.index} className="rounded bg-current/10 px-1 py-0.5 text-[0.9em]">
          {token.slice(1, -1)}
        </code>,
      );
    } else if (match[2]) {
      out.push(<strong key={match.index}>{token.slice(2, -2)}</strong>);
    } else {
      out.push(<em key={match.index}>{token.slice(1, -1)}</em>);
    }
    last = match.index + token.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const isTableRow = (line: string) => line.trim().startsWith("|");
const isSeparator = (line: string) => /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(line) && line.includes("-");
const splitRow = (line: string) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
const listMatch = (line: string) => /^(\s*)- (.*)$/.exec(line);

export const Markdown = memo(function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  const sections: { start: number; title: string }[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    if (line.startsWith("```")) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i += 1;
      blocks.push(
        <pre key={blocks.length} className="my-3 overflow-x-auto rounded border border-current/20 p-3 text-sm">
          <code>{code.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    const heading = /^(#{1,3}) (.*)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      const className =
        level === 1 ? "mb-3 text-2xl font-semibold" : level === 2 ? H2_CLASS : "mb-2 mt-5 font-semibold";
      const Tag = (`h${level}`) as "h1" | "h2" | "h3";
      if (level === 2) sections.push({ start: blocks.length, title: heading[2] });
      blocks.push(
        <Tag key={blocks.length} className={className}>
          {inline(heading[2])}
        </Tag>,
      );
      i += 1;
      continue;
    }

    if (line.startsWith("> ")) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) quote.push(lines[i++].slice(2));
      blocks.push(
        <blockquote key={blocks.length} className="my-3 border-l-4 border-current/30 pl-3 opacity-80">
          {inline(quote.join(" "))}
        </blockquote>,
      );
      continue;
    }

    if (isTableRow(line) && i + 1 < lines.length && isSeparator(lines[i + 1])) {
      const header = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && isTableRow(lines[i])) rows.push(splitRow(lines[i++]));
      blocks.push(
        <div key={blocks.length} className="my-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr>
                {header.map((cell, c) => (
                  <th key={c} className="border-b border-current/30 px-2 py-1 font-semibold">
                    {inline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c} className="border-b border-current/10 px-2 py-1 align-top">
                      {inline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    if (listMatch(line)) {
      const items: { depth: number; text: string }[] = [];
      let match = listMatch(lines[i]);
      while (i < lines.length && match) {
        items.push({ depth: Math.floor(match[1].length / 2), text: match[2] });
        i += 1;
        match = i < lines.length ? listMatch(lines[i]) : null;
      }
      blocks.push(
        <ul key={blocks.length} className="my-3 grid gap-1.5">
          {items.map((item, n) => {
            const box = /^\[( |x)\] (.*)$/.exec(item.text);
            return (
              <li
                key={n}
                style={{ marginLeft: `${(item.depth + (box ? 0 : 1)) * 1.25}rem` }}
                className={box ? "flex items-start gap-2" : "list-disc"}
              >
                {box ? (
                  <>
                    <input type="checkbox" defaultChecked={box[1] === "x"} className="mt-1.5" />
                    <span>{inline(box[2])}</span>
                  </>
                ) : (
                  inline(item.text)
                )}
              </li>
            );
          })}
        </ul>,
      );
      continue;
    }

    const paragraph: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith("```") &&
      !/^#{1,3} /.test(lines[i]) &&
      !lines[i].startsWith("> ") &&
      !listMatch(lines[i]) &&
      !isTableRow(lines[i])
    ) {
      paragraph.push(lines[i++].trim());
    }
    blocks.push(
      <p key={blocks.length} className="my-3">
        {inline(paragraph.join(" "))}
      </p>,
    );
  }

  return <div className="leading-relaxed">{hasStages(sections) ? collapseSections(blocks, sections) : blocks}</div>;
});

const hasStages = (sections: { title: string }[]) => sections.some(({ title }) => /^(stage|step)\b/i.test(title));

function collapseSections(blocks: ReactNode[], sections: { start: number; title: string }[]): ReactNode[] {
  return [
    ...blocks.slice(0, sections[0].start),
    ...sections.map(({ start, title }, n) => (
      <CollapsibleSection key={`${start}-${title}`} title={inline(title)}>
        {blocks.slice(start + 1, sections[n + 1]?.start ?? blocks.length)}
      </CollapsibleSection>
    )),
  ];
}
