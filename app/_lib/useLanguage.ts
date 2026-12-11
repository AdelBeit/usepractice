import type { Extension } from "@codemirror/state";
import { useEffect, useState } from "react";
import { language } from "./editor-parts";

const NONE: Extension = [];

export function languageKind(fileName: string): "script" | "markdown" | "none" {
  if (fileName.endsWith(".md")) return "markdown";
  return fileName.endsWith(".txt") ? "none" : "script";
}

// The markdown package is fetched when the first markdown file is opened.
export function useLanguage(fileName: string): Extension {
  const [markdownLanguage, setMarkdownLanguage] = useState<Extension | null>(null);
  const kind = languageKind(fileName);
  const needsMarkdown = kind === "markdown" && markdownLanguage === null;

  useEffect(() => {
    if (!needsMarkdown) return;
    let cancelled = false;
    import("@codemirror/lang-markdown").then(
      // Highlighting only, so typing behaves as it does in other files.
      ({ markdown }) => {
        if (!cancelled) setMarkdownLanguage(markdown({ addKeymap: false, completeHTMLTags: false, pasteURLAsLink: false }));
      },
      (error) => console.warn("Markdown highlighting did not load.", error),
    );
    return () => {
      cancelled = true;
    };
  }, [needsMarkdown]);

  if (kind === "script") return language;
  return kind === "markdown" && markdownLanguage ? markdownLanguage : NONE;
}
