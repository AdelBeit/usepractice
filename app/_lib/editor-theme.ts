import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import type { Extension } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";

const fade = (percent: number) => `color-mix(in srgb, var(--foreground) ${percent}%, transparent)`;

const highlight = HighlightStyle.define([
  { tag: t.comment, color: "var(--syn-comment)", fontStyle: "italic" },
  { tag: [t.keyword, t.modifier, t.operatorKeyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword], color: "var(--syn-keyword)" },
  { tag: [t.string, t.special(t.string), t.regexp], color: "var(--syn-string)" },
  { tag: [t.number, t.integer, t.float], color: "var(--syn-number)" },
  { tag: [t.bool, t.null, t.atom, t.self], color: "var(--syn-constant)" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "var(--syn-function)" },
  { tag: [t.typeName, t.className, t.namespace], color: "var(--syn-type)" },
  { tag: t.propertyName, color: "var(--syn-property)" },
  { tag: t.attributeName, color: "var(--syn-attribute)" },
  { tag: t.tagName, color: "var(--syn-tag)" },
  { tag: t.invalid, color: "var(--error)" },
  { tag: t.heading, color: "var(--syn-keyword)", fontWeight: "bold" },
  { tag: t.emphasis, color: "var(--syn-property)", fontStyle: "italic" },
  { tag: t.strong, color: "var(--syn-property)", fontWeight: "bold" },
  { tag: t.link, color: "var(--syn-function)", textDecoration: "underline" },
  { tag: t.url, color: "var(--syn-string)" },
]);

function build(dark: boolean): Extension {
  const tooltipColor = (token: string) => `color-mix(in srgb, var(--syn-${token}) 50%, ${dark ? "white" : "black"})`;
  return [
    EditorView.darkTheme.of(dark),
    EditorView.editorAttributes.of({ class: "practice-code-editor" }),
    EditorView.theme(
      {
        "&": { color: "var(--foreground)", backgroundColor: "var(--background)" },
        "&.cm-focused": { outline: "none" },
        ".cm-content": { caretColor: "var(--foreground)" },
        ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--foreground)" },
        ".cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": {
          backgroundColor: "var(--selection)",
        },
        ".cm-activeLine": { backgroundColor: fade(6) },
        ".cm-gutters": { backgroundColor: "var(--background)", color: fade(45), border: "none" },
        ".cm-activeLineGutter": { backgroundColor: fade(6), color: "var(--foreground)" },
        "&.cm-focused .cm-matchingBracket, &.cm-focused .cm-nonmatchingBracket": { backgroundColor: fade(18) },
        ".cm-unnecessary": { opacity: "0.5" },
        // Only the hint's own underline goes. An error on the same text keeps its underline.
        ".cm-lintRange-hint.cm-unnecessary": { backgroundImage: "none" },
        ".cm-tooltip": {
          backgroundColor: "var(--surface)",
          color: "var(--foreground)",
          border: `1px solid ${fade(40)}`,
          borderRadius: "6px",
          boxShadow: "0 8px 24px rgb(0 0 0 / 0.25)",
        },
        ".cm-tooltip-hover": {
          maxWidth: "min(36rem, 90vw)",
          overflow: "auto",
          backgroundColor: "color-mix(in srgb, var(--foreground) 10%, var(--background))",
          color: `color-mix(in srgb, var(--foreground) 90%, ${dark ? "white" : "black"})`,
        },
        ".cm-tooltip-hover .cm-tooltip-section": { padding: "8px 12px", whiteSpace: "pre-wrap" },
        ".cm-tooltip-hover .cm-tooltip-section:not(:first-child)": { borderTop: `1px solid ${fade(20)}` },
        ".cm-signature": { fontFamily: "monospace", fontSize: "0.8125rem" },
        ".quick-info-keyword": { color: tooltipColor("keyword") },
        ".quick-info-stringLiteral, .quick-info-regularExpressionLiteral": { color: tooltipColor("string") },
        ".quick-info-numericLiteral": { color: tooltipColor("number") },
        ".quick-info-constant": { color: tooltipColor("constant") },
        ".quick-info-functionName, .quick-info-methodName": { color: tooltipColor("function") },
        ".quick-info-aliasName, .quick-info-typeName, .quick-info-className, .quick-info-interfaceName, .quick-info-enumName, .quick-info-typeParameterName, .quick-info-moduleName": {
          color: tooltipColor("type"),
        },
        ".quick-info-propertyName, .quick-info-fieldName, .quick-info-enumMemberName": { color: tooltipColor("property") },
        ".cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected]": {
          backgroundColor: "var(--selection)",
          color: "var(--foreground)",
        },
      },
      { dark },
    ),
    syntaxHighlighting(highlight),
  ];
}

export const lightEditorTheme = build(false);
export const darkEditorTheme = build(true);
