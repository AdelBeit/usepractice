"use client";

import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { useRef, useState } from "react";
import { useCommand } from "./command-registry";
import type { StarterFile } from "./files";
import { FilesPanel } from "./FilesPanel";
import { Markdown } from "./Markdown";
import { practiceFonts } from "./practice-fonts";
import type { ProblemItem } from "./problem-set";
import { DoneCheckbox, useDoneState } from "./ProblemList";
import { ProblemSearch } from "./ProblemSearch";
import { ProblemSpotlight } from "./ProblemSpotlight";
import type { SolutionFile } from "./solution-files";
import { StepLink } from "./StepLink";
import { useWorkspace } from "./WorkspaceContext";

const ICON_BUTTON = "rounded border border-current/30 p-1.5 hover:border-current";

const CHIP = "rounded-full bg-current/5 px-2.5 py-0.5 text-xs text-current/75 shadow-[inset_0_1px_3px_rgb(0_0_0/12%)]";

export type SidePaneProps = {
  slug: string;
  title: string;
  number?: number;
  tier?: string;
  topics?: string[];
  prompt: string;
  demoHref?: string;
  problems: ProblemItem[];
};

export function SidePane({ problem, slug, title, number, tier, topics = [], prompt, demoHref, problems, hasFiles, starter, solutionFiles }: SidePaneProps & { problem: string; hasFiles: boolean; starter: StarterFile[]; solutionFiles: SolutionFile[] }) {
  const hidden = useWorkspace((state) => state.hidden);
  const panel = useWorkspace((state) => state.panel);
  const togglePanel = useWorkspace((state) => state.togglePanel);
  const showPanel = useWorkspace((state) => state.showPanel);
  const { done, setDone } = useDoneState();
  const position = problems.findIndex((item) => item.slug === slug);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const [filesFocusRequest, setFilesFocusRequest] = useState(0);

  useCommand("toggleProblem", () => togglePanel("readme"));
  useCommand("searchProblems", () => {
    if (hidden) setSpotlightOpen(true);
    else searchInput.current?.focus();
  });
  useCommand(
    "showFiles",
    () => {
      showPanel("files");
      setFilesFocusRequest((count) => count + 1);
    },
    hasFiles,
  );
  useCommand("markDone", () => setDone(slug, true), !done[slug]);
  useCommand("markNotDone", () => setDone(slug, false), Boolean(done[slug]));

  return (
    <>
      <aside
        id="problem-text"
        aria-label={panel === "files" ? "Files" : "Problem"}
        className={
          hidden
            ? "hidden"
            : `flex min-w-0 flex-col border-b border-current/20 lg:sticky lg:top-0 lg:h-screen lg:w-[28rem] lg:shrink-0 lg:border-b-0 lg:border-r ${practiceFonts}`
        }
      >
        <div className={panel === "readme" ? "flex flex-col p-4 lg:flex-1 lg:overflow-y-auto" : "hidden"}>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <DoneCheckbox slug={slug} />
              <h1 className="practice-title min-w-0 text-2xl font-semibold wrap-break-word">
                {number ? <span className="practice-number mr-2 text-xs font-normal tracking-widest opacity-70">{String(number).padStart(3, "0")}</span> : null}
                {title}
              </h1>
            </div>
            {tier ? <span className={CHIP}>{tier}</span> : null}
          </div>
          {demoHref ? (
            <a href={demoHref} target="_blank" rel="noopener" className="mb-4 flex items-center gap-2 self-start rounded border border-current/30 px-3 py-1.5 text-sm hover:border-current">
              Open the demo
              <span className="sr-only"> in a new tab</span>
              <ExternalLink aria-hidden="true" className="size-4" />
            </a>
          ) : null}
          <Markdown source={prompt} />
          {topics.length > 0 ? (
            <details className="mt-6">
              <summary className="cursor-pointer text-sm opacity-60">Topics</summary>
              <ul className="mt-2 flex flex-wrap gap-2">
                {topics.map((topic) => (
                  <li key={topic} className={CHIP}>
                    {topic}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
        </div>
        {hasFiles ? (
          <div id="files-panel" className={panel === "files" ? "flex min-h-0 flex-col lg:flex-1" : "hidden"}>
            <FilesPanel problem={problem} starter={starter} focusRequest={filesFocusRequest} solutionFiles={solutionFiles} />
          </div>
        ) : null}
        <div className="mt-auto flex shrink-0 items-center gap-2 border-t border-current/20 px-4 py-3">
          <ProblemSearch items={problems} done={done} inputRef={searchInput} />
          <StepLink item={problems[position - 1]} label="Previous problem" className={ICON_BUTTON}>
            <ChevronLeft aria-hidden="true" className="size-4" />
          </StepLink>
          <StepLink item={problems[position + 1]} label="Next problem" className={ICON_BUTTON}>
            <ChevronRight aria-hidden="true" className="size-4" />
          </StepLink>
        </div>
      </aside>

      <ProblemSpotlight open={spotlightOpen} onClose={() => setSpotlightOpen(false)} items={problems} done={done} />
    </>
  );
}
